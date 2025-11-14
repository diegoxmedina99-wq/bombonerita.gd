// =========================
// CONFIGURAR EL MES AQUÍ
// =========================
const MES = "diciembre"; 
// Ejemplo: "enero" "febrero" "marzo" ... cambiá según carpeta

const semanas = [
    { nombre: "Semana 1 (1 al 7)", dias: ["01/04", "02/04", "03/04", "04/04", "05/04", "06/04", "07/04"] },
    { nombre: "Semana 2 (8 al 14)", dias: ["08/04", "09/04", "10/04", "11/04", "12/04", "13/04", "14/04"] },
    { nombre: "Semana 3 (15 al 21)", dias: ["15/04", "16/04", "17/04", "18/04", "19/04", "20/04", "21/04"] },
    { nombre: "Semana 4 (22 al 30)", dias: ["22/04", "23/04", "24/04", "25/04", "26/04", "27/04", "28/04", "29/04", "30/04"] },
];

const horas = ["16hs", "17hs", "18hs", "19hs", "20hs", "21hs", "22hs", "23hs"];

const contenedor = document.getElementById("contenedor-tablas");
const btnLimpiar = document.getElementById("limpiar");
const precioInput = document.getElementById("precio");
const totalGeneralEl = document.getElementById("total-general");
const dineroGeneralEl = document.getElementById("dinero-general");

// Crear tablas
semanas.forEach((semana, i) => {
    const div = document.createElement("div");
    div.className = "table-container";
    div.id = `semana-${i + 1}`;

    const titulo = document.createElement("h2");
    titulo.textContent = semana.nombre;
    div.appendChild(titulo);

    const table = document.createElement("table");
    const thead = document.createElement("thead");
    const trHead = document.createElement("tr");

    trHead.innerHTML = `
        <th>Fecha</th>
        ${horas.map(h => `<th>${h}</th>`).join("")}
        <th>Total Día</th>
        <th>Dinero Día</th>
    `;

    thead.appendChild(trHead);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");

    semana.dias.forEach((dia, dIndex) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${dia}</td>
            ${horas.map((_, hIndex) =>
                `<td><input type="checkbox" id="chk-${MES}-${i}-${dIndex}-${hIndex}"></td>`
            ).join("")}
            <td class="total">0</td>
            <td class="dinero">$0</td>
        `;
        tbody.appendChild(tr);
    });

    table.appendChild(tbody);

    const resumen = document.createElement("div");
    resumen.className = "resumen-semana";
    resumen.innerHTML = `
        Total ${semana.nombre}: <span id="total-semana-${i + 1}">0</span> turnos |
        Dinero: <span id="dinero-semana-${i + 1}">$0</span>
    `;

    div.appendChild(table);
    div.appendChild(resumen);
    contenedor.appendChild(div);
});

// Actualizar totales
function actualizarTotales() {
    const precio = parseFloat(precioInput.value) || 0;
    let totalGeneral = 0;
    let dineroGeneral = 0;

    semanas.forEach((_, i) => {
        const semanaDiv = document.getElementById(`semana-${i + 1}`);
        const filas = semanaDiv.querySelectorAll("tbody tr");
        let totalSemana = 0;
        let dineroSemana = 0;

        filas.forEach(fila => {
            const checks = fila.querySelectorAll("input[type='checkbox']");
            const marcados = [...checks].filter(chk => chk.checked).length;
            const dineroDia = marcados * precio;

            fila.querySelector(".total").textContent = marcados;
            fila.querySelector(".dinero").textContent = `$${dineroDia}`;

            totalSemana += marcados;
            dineroSemana += dineroDia;
        });

        document.getElementById(`total-semana-${i + 1}`).textContent = totalSemana;
        document.getElementById(`dinero-semana-${i + 1}`).textContent = `$${dineroSemana}`;

        totalGeneral += totalSemana;
        dineroGeneral += dineroSemana;
    });

    totalGeneralEl.textContent = totalGeneral;
    dineroGeneralEl.textContent = `$${dineroGeneral}`;
    guardarDatos();
}

// Guardar en localStorage
function guardarDatos() {
    const datos = {};

    document.querySelectorAll("input[type='checkbox']").forEach(chk => {
        datos[chk.id] = chk.checked;
    });

    datos.precio = precioInput.value;

    localStorage.setItem(`turnosGuardados-${MES}`, JSON.stringify(datos));
}

// Cargar datos
function cargarDatos() {
    const guardados = JSON.parse(localStorage.getItem(`turnosGuardados-${MES}`) || "{}");

    Object.keys(guardados).forEach(id => {
        if (id.startsWith("chk-")) {
            const chk = document.getElementById(id);
            if (chk) chk.checked = guardados[id];
        }
    });

    if (guardados.precio) precioInput.value = guardados.precio;

    actualizarTotales();
}

// Limpiar todo
btnLimpiar.addEventListener("click", () => {
    if (confirm("¿Seguro que querés borrar todos los turnos y reiniciar el precio?")) {
        localStorage.removeItem(`turnosGuardados-${MES}`);
        document.querySelectorAll("input[type='checkbox']").forEach(chk => chk.checked = false);
        precioInput.value = 100;
        actualizarTotales();
    }
});

// Detectar cambios
document.addEventListener("change", e => {
    if (e.target.matches("input[type='checkbox']") || e.target.id === "precio") {
        actualizarTotales();
    }
});

// Cargar al iniciar
cargarDatos();

