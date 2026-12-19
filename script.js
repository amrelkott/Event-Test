 const STORAGE_KEY = "event13_scans_v2";

    // هنا بتحط بيانات الـ 13 شخص وصورهم
    // الصورة بتتحط في فولدر اسمه images جوه نفس الريبو على GitHub (مثال: images/G01.jpg)
    const guests = {
      "G01": { name: "AMR", photo: "images/AMR.png" },
      "G02": { name: "BOBO",  photo: "images/BOBO.jpg" },
      "G03": { name: "KOUKA", photo: "images/KOUKA.jpg" },
      "G04": { name: "REE",  photo: "images/REE.jpg" },
      "G05": { name: "POP",  photo: "images/POP.jpg" },
      "G06": { name: "DODZ",  photo: "images/DODZ.jpg" },
      "G07": { name: "SARA",  photo: "images/SARA.jpg" },
      "G08": { name: "ALMA",  photo: "images/ALMA.jpg" },
      "G09": { name: "SAMEH",  photo: "images/SAMEH.jpg" },
      "G10": { name: "FORFOR", photo: "images/FORFOR.jpg" },
      "G11": { name: "OMNIA", photo: "images/OMNIA.jpg" },
      "G12": { name: "GIGI", photo: "images/GIGI.jpg" },
      "G13": { name: "JUDY", photo: "images/JUDY.jpg" }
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
