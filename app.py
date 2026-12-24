from flask import Flask, render_template, request

app=Flask(__name__)


@app.route("/")
def home():
    return render_template("login.html")

@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        username = request.form.get("username", "").strip()
        password = request.form.get("password", "")

        # Validate credentials against your PostgreSQL users table
        # using psycopg2 and check_password_hash().

    return render_template("login.html")

@app.route("/signup", methods=["GET", "POST"])
def signup():
    return render_template("signup.html")


if __name__=="__main__":
    app.run(debug=True)