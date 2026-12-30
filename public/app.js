const tabelle = document.getElementById("tabelle");
const anzahlDashboardOff = document.getElementById("anzahlOff");
const anzahlDashboardOn = document.getElementById("anzahlOn");

async function laden() {
    const antwort = await fetch("/maschinen");
    const maschinen = await antwort.json();
    zaehleStatus(maschinen);

    tabelle.innerHTML = ""; 

    for (const m of maschinen) {
        const zeile = tabelle.insertRow();
        zeile.insertCell().textContent = m.name;
        zeile.insertCell().textContent = m.status;
        zeile.insertCell().textContent = m.stueck;
    
        const knopf = document.createElement("button");
        knopf.textContent = "Umschalten";
        knopf.addEventListener("click", () => umschalten(m));
        zeile.insertCell().append(knopf);
    
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Löschen";
        deleteBtn.addEventListener("click", () => deleteFnc(m));
        zeile.insertCell().append(deleteBtn);
    }
    
}

async function umschalten(m) {
    let neuerStatus;
    if (m.status === "online") {
        neuerStatus = "offline";
    } else {
        neuerStatus = "online";
    }

    await fetch("/maschinen/" + m.id, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: neuerStatus })
    });

    await laden();
}

async function deleteFnc(m) {
    if (!confirm(m.name + " wirklich löschen?")) {
        return;
    }

    await fetch("/maschinen/" + m.id, { method: "DELETE" });
    await laden();
}

function zaehleStatus(maschinen) {

    let zaehlerOn = 0;
    let zaehlerOff = 0;

    for (const m of maschinen) {
        if (m.status === "offline") {
            zaehlerOff++;
        } else {
            zaehlerOn++;
        }
    } 

    anzahlDashboardOn.textContent = "Online: " + zaehlerOn; 
    anzahlDashboardOff.textContent = "Offline: " + zaehlerOff; 

}

const formular = document.getElementById("formular");

formular.addEventListener("submit", async (event) => {
    event.preventDefault(); 

    const name = document.getElementById("name").value;
    const status = document.getElementById("status").value;
    const stueck = Number(document.getElementById("stueck").value);

    const antwort = await fetch("/maschinen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, status, stueck })
    });

    if (!antwort.ok) {
        const daten = await antwort.json();
        alert(daten.fehler);
        return;
    }

    formular.reset()
    await laden();
});

laden();