'use client';
import React, { useEffect, useState, useRef } from 'react';
import { createClient } from '@sanity/client';
import { Html5QrcodeScanner } from 'html5-qrcode';

// 1. Konfigurasi Sanity Mika
const client = createClient({
  projectId: 'jbaxg6pb',
  dataset: 'production',
  apiVersion: '2026-03-29',
  token: 'skDkqQG9J35hOefbuWpFVW8KxWJIV8BpvKEYUGQacKx9bXOJfZD29LU3XmbZuxWQUcvCK4vnxOXI89duuxDaxstzBbQyiR980OmrU3HQKV6ZS8J3g74RhgxQWwaktFqqDekROvR3IdtH0kICkFFmqQoVyqIoGXc4FvVoRatNVYLMbSouL7W6', 
  useCdn: false,
});

export default function App() {
  const [isProcessing, setIsProcessing] = useState(false);
  const scannerRef = useRef(null);

  useEffect(() => {
    // Inisialisasi Scanner Web dengan Optimasi Kecepatan
    const scanner = new Html5QrcodeScanner('reader', {
      fps: 20, // Dinaikkan dari 10 ke 20 agar deteksi lebih instan
      qrbox: { width: 250, height: 250 }, // Ukuran box yang pas untuk fokus cepat
      rememberLastUsedCamera: true,
      aspectRatio: 1.0,
      supportedScanTypes: [0] // Fokus hanya pada QR Code
    });

    scanner.render(onScanSuccess, onScanFailure);
    scannerRef.current = scanner;

    async function onScanSuccess(decodedText) {
      if (isProcessing) return;
      
      setIsProcessing(true); // Kunci proses
      
      // Feedback getar singkat (hanya di Android yang mendukung)
      if (navigator.vibrate) navigator.vibrate(50);

      console.log("🔍 HASIL SCAN:", decodedText);

      const rawContent = decodedText.trim();
      const sanityId = rawContent.startsWith('pendaftar-') 
        ? rawContent 
        : `pendaftar-${rawContent.replace(/[^0-9]/g, '')}`;

      try {
        const result = await client
          .patch(sanityId)
          .set({ hadir: true })
          .commit();

        // Alert bawaan browser terkadang memblokir thread, 
        // tapi paling aman untuk memastikan panitia melihat hasilnya
        alert(`✅ CHECK-IN BERHASIL\nNama: ${result.nama}\nStatus: Hadir`);
      } catch (err) {
        console.error("❌ ERROR:", err.message);
        const errorMsg = err.message.includes("not found") 
          ? `ID [${sanityId}] tidak ditemukan.` 
          : "Gagal update data. Cek koneksi atau CORS Sanity.";
        alert(`❌ GAGAL: ${errorMsg}`);
      } finally {
        // JEDA DIPERSEMPIT: dari 3 detik ke 1.5 detik agar antrean lancar
        setTimeout(() => setIsProcessing(false), 1500);
      }
    }

    function onScanFailure(error) {
      // Abaikan error saat mencari QR agar tidak memenuhi log
    }

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(e => console.error(e));
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isProcessing]);

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>BIB DOORPRIZE SCANNER</h1>
        <p style={styles.subtitle}>Arahkan kamera ke QR Code pendaftaran</p>
      </header>
      
      <div style={styles.scannerWrapper}>
        <div id="reader" style={styles.reader}></div>
      </div>

      {isProcessing && (
        <div style={styles.loadingOverlay}>
          <div style={styles.loadingBox}>MEMPROSES DATA...</div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    minHeight: '100vh',
    backgroundColor: '#0f172a',
    color: 'white',
    fontFamily: 'sans-serif',
    padding: '20px'
  },
  header: { textAlign: 'center', marginBottom: '20px', marginTop: '20px' },
  title: { color: '#eab308', margin: '0', fontSize: '24px', fontWeight: '900', letterSpacing: '1px' },
  subtitle: { color: '#94a3b8', fontSize: '14px', marginTop: '5px' },
  scannerWrapper: {
    width: '100%',
    maxWidth: '500px',
    borderRadius: '16px',
    overflow: 'hidden',
    border: '4px solid #eab308',
    backgroundColor: '#000',
    boxShadow: '0 10px 25px rgba(0,0,0,0.5)'
  },
  reader: { width: '100%' },
  loadingOverlay: {
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100
  },
  loadingBox: {
    padding: '15px 30px',
    backgroundColor: '#eab308',
    color: '#0f172a',
    borderRadius: '50px',
    fontWeight: '900',
    fontSize: '14px',
    boxShadow: '0 4px 15px rgba(234, 179, 8, 0.4)'
  }
};