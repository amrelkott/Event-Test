 const STORAGE_KEY = "event13_scans_v2";

    // هنا بتحط بيانات الـ 13 شخص وصورهم
    // الصورة بتتحط في فولدر اسمه images جوه نفس الريبو على GitHub (مثال: images/G01.jpg)
    const guests = {
      "G01": { name: "Amr",  role: "VIP",   note: "Table 1", photo: "images/Amr.png" },
      "G02": { name: "Guest 2",  role: "Guest", note: "Table 1", photo: "images/G02.jpg" },
      "G03": { name: "Guest 3",  role: "Guest", note: "Table 1", photo: "images/G03.jpg" },
      "G04": { name: "Guest 4",  role: "Guest", note: "Table 2", photo: "images/G04.jpg" },
      "G05": { name: "Guest 5",  role: "Guest", note: "Table 2", photo: "images/G05.jpg" },
      "G06": { name: "Guest 6",  role: "Guest", note: "Table 2", photo: "images/G06.jpg" },
      "G07": { name: "Guest 7",  role: "Guest", note: "Table 2", photo: "images/G07.jpg" },
      "G08": { name: "Guest 8",  role: "Guest", note: "Table 3", photo: "images/G08.jpg" },
      "G09": { name: "Guest 9",  role: "Guest", note: "Table 3", photo: "images/G09.jpg" },
      "G10": { name: "Guest 10", role: "Guest", note: "Table 3", photo: "images/G10.jpg" },
      "G11": { name: "Guest 11", role: "Guest", note: "Table 3", photo: "images/G11.jpg" },
      "G12": { name: "Guest 12", role: "Guest", note: "Table 4", photo: "images/G12.jpg" },
      "G13": { name: "Guest 13", role: "Guest", note: "Table 4", photo: "images/G13.jpg" }
    };

    let scans = [];
    try {
      scans = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch (_) {
      scans = [];
    }

    let modalOpen = false;
    let cooldown = false;

    function renderList() {
      document.getElementById("count").textContent = scans.length;
      document.getElementById("list").innerHTML = Object.entries(guests).map(([id, g]) => {
        const count = scans.filter((s) => s === id).length;
        return `<li class="${count > 0 ? "checked" : ""}">
          <span>${g.name} <small style="color:#888">(${id})</small></span>
          <span>${count > 0 ? `✓ ${count}x` : "Pending"}</span>
        </li>`;
      }).join("");
    }

    function showModal(id, guest, scanCount) {
      modalOpen = true;
      const img = document.getElementById("m-photo");
      img.onerror = () => {
        img.src = "https://via.placeholder.com/150?text=" + encodeURIComponent(id);
      };
      img.src = guest.photo;

      document.getElementById("m-badge").textContent = `Check-in #${scanCount}`;
      document.getElementById("m-name").textContent = guest.name;
      document.getElementById("m-id").textContent = id;
      document.getElementById("m-role").textContent = guest.role;
      document.getElementById("m-note").textContent = guest.note;
      document.getElementById("guest-modal").classList.add("show");
    }

    function closeModal() {
      document.getElementById("guest-modal").classList.remove("show");
      modalOpen = false;
      cooldown = true;
      setTimeout(() => { cooldown = false; }, 1000);
    }

    function setStatus(text, type) {
      const el = document.getElementById("status");
      el.textContent = text;
      el.className = type || "";
    }

    function onScanSuccess(decodedText) {
      if (modalOpen || cooldown) return;

      const code = String(decodedText || "").trim();
      if (!Object.prototype.hasOwnProperty.call(guests, code)) {
        cooldown = true;
        setStatus(`❌ Invalid QR: ${code}`, "err");
        setTimeout(() => { cooldown = false; }, 1500);
        return;
      }

      scans.push(code);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(scans));
      const scanCount = scans.filter((s) => s === code).length;

      setStatus(`✅ Scanned: ${guests[code].name} (#${scanCount})`, "ok");
      renderList();
      showModal(code, guests[code], scanCount);
    }

    function resetCheckIns() {
      if (!confirm("Reset all scans?")) return;
      scans = [];
      localStorage.removeItem(STORAGE_KEY);
      renderList();
      setStatus("Point camera at a guest's QR code", "");
    }

    window.addEventListener("DOMContentLoaded", () => {
      renderList();
      if (typeof Html5QrcodeScanner === "function") {
        const scanner = new Html5QrcodeScanner("reader", { fps: 10, qrbox: 220 }, false);
        scanner.render(onScanSuccess, () => {});
      } else {
        setStatus("❌ Scanner library failed to load", "err");
      }
    });