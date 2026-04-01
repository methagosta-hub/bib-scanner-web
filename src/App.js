'use client';
import React, { useEffect, useState, useRef } from 'react';
import { createClient } from '@sanity/client';
import { Html5QrcodeScanner } from 'html5-qrcode';

// 1. Konfigurasi Sanity (Gunakan token asli kamu di sini)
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
    // Inisialisasi Scanner Web
    const scanner = new Html5QrcodeScanner('reader', {
      fps: 10,
      qrbox: { width: 280, height: 280 },
      rememberLastUsedCamera: true,
      aspectRatio: 1.0
    });

    scanner.render(onScanSuccess, onScanFailure);
    scannerRef.current = scanner;

    async function onScanSuccess(decodedText) {
      if (isProcessing) return;
      
      setIsProcessing(true);
      console.log("🔍 HASIL SCAN:", decodedText);

      // Logika Penentuan ID Sanity (Sama seperti index.tsx kamu)
      const rawContent = decodedText.trim();
      const sanityId = rawContent.startsWith('pendaftar-') 
        ? rawContent 
        : `pendaftar-${rawContent.replace(/[^0-9]/g, '')}`;

      try {
        const result = await client
          .patch(sanityId)
          .set({ hadir: true })
          .commit();

        alert(`✅ CHECK-IN BERHASIL\nNama: ${result.nama}\nStatus: Hadir`);
      } catch (err) {
        console.error("❌ ERROR:", err.message);
        const errorMsg = err.message.includes("not found") 
          ? `ID [${sanityId}] tidak ditemukan.` 
          : "Gagal update data. Cek koneksi atau CORS Sanity.";
        alert(`❌ GAGAL: ${errorMsg}`);
      } finally {
        // Beri jeda 3 detik sebelum bisa scan lagi
        setTimeout(() => setIsProcessing(false), 3000);
      }
    }

    function onScanFailure(error) {
      // Abaikan error saat mencari QR
    }

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(e => console.error(e));
      }
    };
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
  title: { color: '#eab308', margin: '0', fontSize: '24px', fontWeight: '900' },
  subtitle: { color: '#94a3b8', fontSize: '14px', marginTop: '5px' },
  scannerWrapper: {
    width: '100%',
    maxWidth: '500px',
    borderRadius: '16px',
    overflow: 'hidden',
    border: '4px solid #eab308',
    backgroundColor: '#000'
  },
  reader: { width: '100%' },
  loadingOverlay: {
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100
  },
  loadingBox: {
    padding: '20px 40px',
    backgroundColor: '#eab308',
    color: '#0f172a',
    borderRadius: '50px',
    fontWeight: '900',
    letterSpacing: '1px'
  }
};