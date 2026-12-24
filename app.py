
import os
import psycopg2
from flask import Flask, render_template, request, redirect, url_for, session
from werkzeug.security import check_password_hash, generate_password_hash


app=Flask(__name__)

# SECRET_KEY="CReA_7f9d2a6b8e4c1f0a93d5b7e2c8a6410f6d3b9e5a2c7f8140"

app.secret_key = os.environ.get("SECRET_KEY")


# app.config["SECRET_KEY"] = os.environ.get(
#     "SECRET_KEY",
#     "CReA_7f9d2a6b8e4c1f0a93d5b7e2c8a6410f6d3b9e5a2c7f8140"
# )

if not app.secret_key:
    raise RuntimeError("SECRET_KEY environment variable is not configured.")

DATABASE_URL= "postgresql://db1_bop7_user:ifwmYSn8mRZHov2z1RMVXfetfSCCxzzH@dpg-dcduhm6k1f9s739vdu6g-a.oregon-postgres.render.com/db1_bop7"


def get_db_connection():
    return psycopg2.connect(DATABASE_URL)


@app.route("/")
def home():
    return render_template("login.html")

@app.route("/index")
def index():
    return render_template("index.html")

def logout():
    return render_template("login.html")

@app.route("/login", methods=["GET", "POST"])
def login():

    if request.method == "POST":

        username = request.form.get("username", "").strip()
        password = request.form.get("password", "")

        # Check empty fields
        if not username or not password:
            return render_template(
                "login.html",
                error="Please enter your username and password."
            )

        conn = None

        try:
            conn = get_db_connection()

            cursor = conn.cursor()

            # Search for the username in PostgreSQL
            cursor.execute(
                """
                SELECT id, username, password
                FROM users
                WHERE username = %s
                """,
                (username,)
            )

            user = cursor.fetchone()

            cursor.close()

            # Check whether user exists
            if user is None:
                return render_template(
                    "login.html",
                    error="Username does not exist."
                )

            user_id, db_username, hashed_password = user

            # Verify entered password against stored hash
            if check_password_hash(hashed_password, password):

                # Login successful
                session["user_id"] = user_id
                session["username"] = db_username

                return redirect(url_for("index"))

            else:
                return render_template(
                    "login.html",
                    error="Incorrect password."
                )

        except psycopg2.Error:
            app.logger.exception("PostgreSQL login error")

            return render_template(
                "login.html",
                error="Database connection error. Please try again."
            )

        finally:
            if conn:
                conn.close()

    return render_template("login.html")




@app.route("/signup", methods=["GET", "POST"])
def signup():

    if request.method == "POST":

        # Get form data
        username = request.form.get("username", "").strip()
        email = request.form.get("email", "").strip()
        password = request.form.get("password", "")
        confirm_password = request.form.get("confirm_password", "")

        # Validate empty fields
        if not username or not email or not password or not confirm_password:
            return render_template(
                "signup.html",
                error="All fields are required."
            )

        # Validate username
        if len(username) < 3 or len(username) > 20:
            return render_template(
                "signup.html",
                error="Username must be between 3 and 20 characters."
            )

        # Validate password length
        if len(password) < 8:
            return render_template(
                "signup.html",
                error="Password must contain at least 8 characters."
            )

        # Check password confirmation
        if password != confirm_password:
            return render_template(
                "signup.html",
                error="Passwords do not match."
            )

        conn = None

        try:
            conn = get_db_connection()
            cursor = conn.cursor()

            # Hash password
            hashed_password = generate_password_hash(password)

            # Insert user into PostgreSQL
            cursor.execute(
                """
                INSERT INTO users (username, email, password)
                VALUES (%s, %s, %s)
                ON CONFLICT DO NOTHING
                RETURNING id
                """,
                (username, email, hashed_password)
            )

            new_user = cursor.fetchone()

            if new_user is None:
                conn.rollback()
                return render_template(
                    "signup.html",
                    error="Username or email already exists."
                )

            conn.commit()

            cursor.close()

            return redirect(url_for("login"))

        except psycopg2.Error:
            if conn:
                conn.rollback()

            app.logger.exception("Signup database error")

            return render_template(
                "signup.html",
                error="Unable to create account. Please try again."
            )

        finally:
            if conn:
                conn.close()

    return render_template("signup.html")


if __name__=="__main__":
    app.run(debug=True)