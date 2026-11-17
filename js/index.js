document.addEventListener("DOMContentLoaded", () => {
    const loginForm = document.getElementById("loginForm");
    const passwordInput = document.getElementById("passwordInput");
    const togglePassword = document.getElementById("togglePassword");

    // Alternar visibilidad de contraseña de forma inmediata
    if (togglePassword && passwordInput) {
        togglePassword.addEventListener("click", () => {
            const isPassword = passwordInput.getAttribute("type") === "password";
            passwordInput.setAttribute("type", isPassword ? "text" : "password");
            togglePassword.textContent = isPassword ? "🙈" : "👁";
        });
    }

    // Captura estática del formulario de login
    if (loginForm) {
        loginForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const emailValue = loginForm.querySelector('input[type="email"]').value;
            console.log("LOGIN // Identificador: " + emailValue);
            alert("PROCESANDO IDENTIFICACIÓN EN EL SERVIDOR");
        });
    }
});











// Añade este bloque al final de tu archivo js/index.js
const btnCrearCuenta = document.querySelector('.border-zinc-800.px-3.py-2');

if (btnCrearCuenta) {
    btnCrearCuenta.addEventListener('click', () => {
        // Redirecciona instantáneamente a la pantalla de registro
        window.location.href = "registro.html";
    });
}

