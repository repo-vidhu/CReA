
document.addEventListener("DOMContentLoaded", function () {

    // =================================================
    // 1. PASSWORD VISIBILITY
    // =================================================

    const passwordInput = document.getElementById("password");
    const toggleButton = document.querySelector(".toggle-password");

    if (passwordInput && toggleButton) {

        toggleButton.addEventListener("click", function () {

            const isPassword = passwordInput.type === "password";

            passwordInput.type = isPassword ? "text" : "password";

            toggleButton.textContent = isPassword ? "HIDE" : "SHOW";

        });

    }


    // =================================================
    // 2. LOGIN FORM VALIDATION
    // =================================================

    const loginForm = document.querySelector(".login-form");

    if (loginForm) {

        loginForm.addEventListener("submit", function (event) {

            const username = document.getElementById("username");
            const password = document.getElementById("password");
            const loginButton = loginForm.querySelector(".login-button");

            if (!username.value.trim() || !password.value) {

                event.preventDefault();

                alert("Please enter your username and password.");

                return;

            }

            if (loginButton) {

                loginButton.disabled = true;

                loginButton.textContent = "AUTHENTICATING...";

            }

        });

    }


    // =================================================
    // 3. DASHBOARD SIDEBAR NAVIGATION
    // =================================================

    const navItems = document.querySelectorAll(".nav-item[data-page]");
    const pages = document.querySelectorAll(".page");

    navItems.forEach(function (item) {

        item.addEventListener("click", function () {

            const targetPage = item.dataset.page;

            const selectedPage = document.getElementById(targetPage);

            if (!selectedPage) {
                return;
            }

            navItems.forEach(function (nav) {
                nav.classList.remove("active");
            });

            item.classList.add("active");

            pages.forEach(function (page) {
                page.classList.remove("active");
            });

            selectedPage.classList.add("active");

        });

    });


    // =================================================
    // 4. LIVE PARTICLE NETWORK BACKGROUND
    // =================================================

    const canvas = document.getElementById("loginBackground");

    if (!canvas) {
        return;
    }

    const ctx = canvas.getContext("2d");

    if (!ctx) {
        return;
    }

    let particles = [];

    let width = 0;
    let height = 0;

    let animationFrame = null;

    const particleCount = 75;
    const connectionDistance = 140;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;


    // CREATE PARTICLES

    function createParticles() {

        particles = [];

        for (let i = 0; i < particleCount; i++) {

            particles.push({

                x: Math.random() * width,

                y: Math.random() * height,

                radius: Math.random() * 2 + 1,

                vx: (Math.random() - 0.5) * 0.45,

                vy: (Math.random() - 0.5) * 0.45,

                opacity: Math.random() * 0.45 + 0.2

            });

        }

    }


    // RESIZE CANVAS

    function resizeCanvas() {

        const dpr = Math.min(
            window.devicePixelRatio || 1,
            2
        );

        width = window.innerWidth;
        height = window.innerHeight;

        canvas.width = width * dpr;
        canvas.height = height * dpr;

        canvas.style.width = width + "px";
        canvas.style.height = height + "px";

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        createParticles();

        drawParticles(false);

    }


    // DRAW PARTICLES

    function drawParticles(animate = true) {

        ctx.clearRect(0, 0, width, height);


        // UPDATE AND DRAW PARTICLES

        particles.forEach(function (particle) {

            if (animate && !reducedMotion) {

                particle.x += particle.vx;
                particle.y += particle.vy;

            }

            // Keep particles inside the screen

            if (particle.x < 0) {
                particle.x = 0;
                particle.vx *= -1;
            }

            if (particle.x > width) {
                particle.x = width;
                particle.vx *= -1;
            }

            if (particle.y < 0) {
                particle.y = 0;
                particle.vy *= -1;
            }

            if (particle.y > height) {
                particle.y = height;
                particle.vy *= -1;
            }


            // Draw particle

            ctx.beginPath();

            ctx.arc(
                particle.x,
                particle.y,
                particle.radius,
                0,
                Math.PI * 2
            );

            ctx.fillStyle =
                `rgba(22, 134, 83, ${particle.opacity})`;

            ctx.fill();

        });


        // CONNECT NEARBY PARTICLES

        for (let i = 0; i < particles.length; i++) {

            for (let j = i + 1; j < particles.length; j++) {

                const p1 = particles[i];
                const p2 = particles[j];

                const dx = p1.x - p2.x;
                const dy = p1.y - p2.y;

                const distance = Math.sqrt(
                    dx * dx + dy * dy
                );

                if (distance < connectionDistance) {

                    const opacity =
                        (1 - distance / connectionDistance) * 0.18;

                    ctx.beginPath();

                    ctx.moveTo(p1.x, p1.y);

                    ctx.lineTo(p2.x, p2.y);

                    ctx.strokeStyle =
                        `rgba(22, 134, 83, ${opacity})`;

                    ctx.lineWidth = 1;

                    ctx.stroke();

                }

            }

        }

    }


    // ANIMATION LOOP

    function animateBackground() {

        if (document.hidden) {
            animationFrame = null;
            return;
        }

        drawParticles(true);

        animationFrame = requestAnimationFrame(animateBackground);

    }


    // START ANIMATION

    function startAnimation() {

        if (reducedMotion || document.hidden) {
            return;
        }

        if (animationFrame !== null) {
            return;
        }

        animationFrame = requestAnimationFrame(animateBackground);

    }


    // INITIALIZE

    resizeCanvas();

    startAnimation();


    // HANDLE WINDOW RESIZE

    window.addEventListener("resize", function () {

        resizeCanvas();

    });


    // PAUSE WHEN TAB IS HIDDEN

    document.addEventListener("visibilitychange", function () {

        if (document.hidden) {

            if (animationFrame !== null) {

                cancelAnimationFrame(animationFrame);

                animationFrame = null;

            }

        } else {

            startAnimation();

        }

    });

});




/* PASSWORD VISIBILITY TOGGLE */

document.querySelectorAll(".toggle-password").forEach(function (button) {

    button.addEventListener("click", function () {

        const targetId = button.dataset.target || "password";
        const passwordInput = document.getElementById(targetId);

        if (!passwordInput) return;

        const isPassword = passwordInput.type === "password";

        passwordInput.type = isPassword ? "text" : "password";

        button.textContent = isPassword ? "HIDE" : "SHOW";

    });

});


/* SIGNUP FORM VALIDATION */

const signupForm = document.getElementById("signupForm");

if (signupForm) {

    signupForm.addEventListener("submit", function (event) {

        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirm_password").value;

        if (password.length < 8) {
            event.preventDefault();
            alert("Password must contain at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            event.preventDefault();
            alert("Passwords do not match.");
            return;
        }

        const button = document.getElementById("signupButton");

        if (button) {
            button.disabled = true;
            button.textContent = "CREATING ACCOUNT...";
        }

    });

}
