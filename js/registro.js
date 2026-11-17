document.addEventListener("DOMContentLoaded", () => {
    const registroForm = document.getElementById("registroForm");
    const regPassword = document.getElementById("regPassword");
    const regPasswordConfirm = document.getElementById("regPasswordConfirm");
    const cryptoSecurityStatus = document.getElementById("cryptoSecurityStatus");
    const tallaButtons = document.querySelectorAll(".talla-btn");

    // Evaluar fuerza de contraseña de manera estática
    if (regPassword && cryptoSecurityStatus) {
        regPassword.addEventListener("input", (e) => {
            const password = e.target.value;
            if (password.length === 0) {
                cryptoSecurityStatus.textContent = "VACÍO";
                return;
            }
            const hasSufficientLength = password.length >= 8;
            const hasAlphaNumeric = /[a-zA-Z]/.test(password) && /\d/.test(password);
            const hasSpecialChar = /[^a-zA-Z0-9]/.test(password);

            if (hasSufficientLength && hasAlphaNumeric && hasSpecialChar) {
                cryptoSecurityStatus.textContent = "MÁXIMA [SEGURO]";
            } else if (hasSufficientLength && hasAlphaNumeric) {
                cryptoSecurityStatus.textContent = "MEDIA [MEDIO]";
            } else {
                cryptoSecurityStatus.textContent = "ALERTA [DEBIL]";
            }
        });
    }

    // Intercambiar selección de tallas plano (sin transiciones)
    tallaButtons.forEach(button => {
        button.addEventListener("click", () => {
            tallaButtons.forEach(btn => {
                btn.className = "talla-btn border border-zinc-800 py-2.5 cursor-pointer bg-black text-zinc-500 hover:border-zinc-500";
            });
            button.className = "talla-btn border border-neon py-2.5 cursor-pointer bg-neon text-black font-bold";
        });
    });

    // Validación de emparejamiento al enviar
    if (registroForm) {
        registroForm.addEventListener("submit", (e) => {
            if (regPassword && regPasswordConfirm) {
                if (regPassword.value !== regPasswordConfirm.value) {
                    e.preventDefault();
                    alert("ERROR // Las contraseñas ingresadas no coinciden.");
                    regPasswordConfirm.focus();
                    return;
                }
            }
            e.preventDefault();
            alert("REGISTRO TRANSMITIDO // ESPERANDO VALIDACIÓN DE CUPO");
        });
    }
});











// Enlace por ID de vuelta a la pantalla de login
const btnPasarALogin = document.getElementById("btnPasarALogin");
if (btnPasarALogin) {
    btnPasarALogin.addEventListener("click", (e) => {
        e.preventDefault();
        window.location.href = "index.html";
    });
}
