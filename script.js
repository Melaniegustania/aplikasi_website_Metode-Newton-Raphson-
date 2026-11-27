let chartError;
let chartX;

function tampilkanPesanError(pesan) {
  const hasilDiv = document.getElementById("hasil");
  hasilDiv.className = "error-box";
  hasilDiv.innerHTML = `<b>⚠️ Terjadi Kesalahan:</b> ${pesan}`;
  document.getElementById("tabel").innerHTML = "";
}

function hitung() {
  const fxText = document.getElementById("fx").value.trim();
  let dfxText = document.getElementById("dfx").value.trim();
  let x = parseFloat(document.getElementById("x0").value);
  const tol = parseFloat(document.getElementById("tol").value);
  const maxIter = parseInt(document.getElementById("maxIter").value);
  const hasilDiv = document.getElementById("hasil");

  if (!fxText || isNaN(x) || isNaN(tol) || isNaN(maxIter) || maxIter < 1) {
    tampilkanPesanError("Pastikan semua input diisi dengan angka dan fungsi yang valid.");
    return;
  }

  let compiledFx, compiledDfx;
  try {
    compiledFx = math.compile(fxText);
    // Jika turunan dikosongkan, hitung turunan simbolik otomatis
    if (!dfxText) {
      const turunanOtomatis = math.derivative(fxText, 'x').toString();
      dfxText = turunanOtomatis;
      document.getElementById("dfx").value = turunanOtomatis;
    }
    compiledDfx = math.compile(dfxText);
  } catch (err) {
    tampilkanPesanError("Format penulisan fungsi matematika tidak valid. Periksa kembali tanda kurung atau operator.");
    return;
  }

  let tabelHTML = "";
  let iterasiData = [];
  let errorData = [];
  let xData = [];
  let error = 0;
  let konvergen = false;

  for (let i = 1; i <= maxIter; i++) {
    let fx, dfx;
    try {
      fx = compiledFx.evaluate({ x: x });
      dfx = compiledDfx.evaluate({ x: x });
    } catch (err) {
      tampilkanPesanError("Gagal mengevaluasi fungsi pada nilai x = " + x);
      return;
    }

    if (!isFinite(fx) || !isFinite(dfx)) {
      tampilkanPesanError(`Nilai fungsi tak terhingga (NaN/Infinity) pada iterasi ke-${i}. Coba ubah tebakan awal (x₀).`);
      return;
    }

    if (Math.abs(dfx) < 1e-14) {
      tampilkanPesanError(`Turunan f'(x) mendekati atau sama dengan nol pada iterasi ke-${i} (x = ${x.toFixed(6)}). Metode tidak dapat dilanjutkan.`);
      return;
    }

    let xBaru = x - (fx / dfx);
    error = Math.abs(xBaru - x);

    iterasiData.push(i);
    errorData.push(error);
    xData.push(xBaru);

    tabelHTML += `
      <tr>
        <td>${i}</td>
        <td>${x.toFixed(6)}</td>
        <td>${fx.toFixed(6)}</td>
        <td>${dfx.toFixed(6)}</td>
        <td>${error.toFixed(6)}</td>
      </tr>
    `;

    x = xBaru;

    if (error < tol) {
      konvergen = true;
      break;
    }
  }

  document.getElementById("tabel").innerHTML = tabelHTML;
  hasilDiv.className = "";

  if (konvergen) {
    hasilDiv.innerHTML = `
      <b>✅ Akar Hampiran = ${x.toFixed(6)}</b><br>
      Error Terakhir = ${error.toExponential(4)}<br>
      Total Iterasi = ${iterasiData.length}
    `;
  } else {
    hasilDiv.className = "error-box";
    hasilDiv.innerHTML = `
      <b>⚠️ Belum Konvergen hingga iterasi ke-${maxIter}</b><br>
      Nilai x terakhir = ${x.toFixed(6)} | Error terakhir = ${error.toFixed(6)}
    `;
  }

  gambarGrafik("grafikError", chartError, iterasiData, errorData, "Error", "#E91E63", (c) => chartError = c);
  gambarGrafik("grafikX", chartX, iterasiData, xData, "Nilai x", "#9C27B0", (c) => chartX = c);
}

function gambarGrafik(canvasId, chartInstance, labels, data, labelNama, warna, setInstance) {
  const ctx = document.getElementById(canvasId);
  if (chartInstance) chartInstance.destroy();

  const newChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: labelNama,
        data: data,
        borderColor: warna,
        backgroundColor: warna + "33",
        borderWidth: 2.5,
        pointRadius: 4,
        fill: true,
        tension: 0.25
      }]
    },
    options: {
      responsive: true,
      scales: {
        x: { title: { display: true, text: 'Iterasi' } },
        y: { title: { display: true, text: labelNama } }
      }
    }
  });
  setInstance(newChart);
}