// Data awal, disalin dari project Flutter Facilities_manajamen (dummy_data.dart).
import type { Gedung, Laporan, Maintenance } from './types'

export const seedGedung: Gedung[] = [
 {
  "id": "g001",
  "name": "Gedung Utama",
  "alamat": "Jl. Sudirman No. 1, Jakarta Pusat",
  "penanggungJawab": "Ahmad Fauzi",
  "lantai": [
   {
    "id": "l001",
    "name": "Lantai 1",
    "nomor": 1,
    "ruangan": [
     {
      "id": "r001",
      "name": "Ruang Meeting A",
      "tipe": "Ruang Rapat",
      "kapasitas": 20,
      "assets": [
       {
        "id": "a001",
        "name": "AC Daikin 2PK",
        "category": "AC",
        "status": "baik",
        "lastMaintenance": "2025-03-10",
        "serialNumber": "DAI-2024-001",
        "brand": "Daikin",
        "kondisi": 90
       },
       {
        "id": "a002",
        "name": "Proyektor Epson EB-X41",
        "category": "Proyektor",
        "status": "baik",
        "lastMaintenance": "2025-02-15",
        "serialNumber": "EPS-2023-012",
        "brand": "Epson",
        "kondisi": 85
       },
       {
        "id": "a003",
        "name": "Smart TV Samsung 55\"",
        "category": "Smart TV",
        "status": "maintenance",
        "lastMaintenance": "2025-01-20",
        "serialNumber": "SAM-2022-003",
        "brand": "Samsung",
        "kondisi": 70
       }
      ]
     },
     {
      "id": "r002",
      "name": "Ruang Meeting B",
      "tipe": "Ruang Rapat",
      "kapasitas": 10,
      "assets": [
       {
        "id": "a004",
        "name": "AC LG Dual Cool",
        "category": "AC",
        "status": "baik",
        "lastMaintenance": "2025-04-05",
        "serialNumber": "LG-2024-007",
        "brand": "LG",
        "kondisi": 95
       },
       {
        "id": "a005",
        "name": "Whiteboard Besar",
        "category": "Furniture",
        "status": "baik",
        "lastMaintenance": "2024-12-01",
        "serialNumber": "WB-2021-002",
        "brand": "Local",
        "kondisi": 80
       }
      ]
     },
     {
      "id": "r003",
      "name": "Lobby Utama",
      "tipe": "Lobby",
      "kapasitas": 50,
      "assets": [
       {
        "id": "a006",
        "name": "CCTV Hikvision",
        "category": "CCTV",
        "status": "baik",
        "lastMaintenance": "2025-05-01",
        "serialNumber": "HIK-2024-015",
        "brand": "Hikvision",
        "kondisi": 98
       },
       {
        "id": "a007",
        "name": "Lampu LED Panel",
        "category": "Lampu",
        "status": "rusak",
        "lastMaintenance": "2024-11-10",
        "serialNumber": "LED-2022-020",
        "brand": "Philips",
        "kondisi": 40
       }
      ]
     }
    ]
   },
   {
    "id": "l002",
    "name": "Lantai 2",
    "nomor": 2,
    "ruangan": [
     {
      "id": "r004",
      "name": "Divisi Marketing",
      "tipe": "Ruang Kerja",
      "kapasitas": 30,
      "assets": [
       {
        "id": "a008",
        "name": "Printer HP LaserJet",
        "category": "Printer",
        "status": "baik",
        "lastMaintenance": "2025-03-20",
        "serialNumber": "HP-2023-008",
        "brand": "HP",
        "kondisi": 88
       },
       {
        "id": "a009",
        "name": "Lampu TL Fluorescent",
        "category": "Lampu",
        "status": "baik",
        "lastMaintenance": "2025-01-15",
        "serialNumber": "FL-2021-030",
        "brand": "Osram",
        "kondisi": 92
       },
       {
        "id": "a010",
        "name": "CCTV Dome Camera",
        "category": "CCTV",
        "status": "baik",
        "lastMaintenance": "2025-04-10",
        "serialNumber": "CC-2023-005",
        "brand": "Hikvision",
        "kondisi": 96
       }
      ]
     },
     {
      "id": "r005",
      "name": "Ruang HR",
      "tipe": "Ruang Kerja",
      "kapasitas": 15,
      "assets": [
       {
        "id": "a011",
        "name": "AC Panasonic 1.5PK",
        "category": "AC",
        "status": "maintenance",
        "lastMaintenance": "2025-02-28",
        "serialNumber": "PAN-2022-011",
        "brand": "Panasonic",
        "kondisi": 65
       },
       {
        "id": "a012",
        "name": "Fingerprint Scanner",
        "category": "Keamanan",
        "status": "baik",
        "lastMaintenance": "2025-05-05",
        "serialNumber": "FP-2024-002",
        "brand": "ZKTeco",
        "kondisi": 99
       }
      ]
     }
    ]
   },
   {
    "id": "l003",
    "name": "Lantai 3",
    "nomor": 3,
    "ruangan": [
     {
      "id": "r006",
      "name": "Divisi IT",
      "tipe": "Ruang Kerja",
      "kapasitas": 25,
      "assets": [
       {
        "id": "a013",
        "name": "Server Rack Dell",
        "category": "Server",
        "status": "baik",
        "lastMaintenance": "2025-05-10",
        "serialNumber": "SRV-2023-001",
        "brand": "Dell",
        "kondisi": 100
       },
       {
        "id": "a014",
        "name": "UPS APC 3000VA",
        "category": "UPS",
        "status": "baik",
        "lastMaintenance": "2025-04-20",
        "serialNumber": "UPS-2024-003",
        "brand": "APC",
        "kondisi": 95
       },
       {
        "id": "a015",
        "name": "AC Precision 5PK",
        "category": "AC",
        "status": "baik",
        "lastMaintenance": "2025-03-15",
        "serialNumber": "ACP-2022-001",
        "brand": "Stulz",
        "kondisi": 93
       }
      ]
     },
     {
      "id": "r007",
      "name": "Ruang Meeting C",
      "tipe": "Ruang Rapat",
      "kapasitas": 12,
      "assets": [
       {
        "id": "a016",
        "name": "TV LED 50\"",
        "category": "Smart TV",
        "status": "rusak",
        "lastMaintenance": "2024-10-05",
        "serialNumber": "TV-2021-004",
        "brand": "LG",
        "kondisi": 30
       },
       {
        "id": "a017",
        "name": "AC Sharp 2PK",
        "category": "AC",
        "status": "baik",
        "lastMaintenance": "2025-02-10",
        "serialNumber": "SHP-2023-006",
        "brand": "Sharp",
        "kondisi": 87
       }
      ]
     }
    ]
   },
   {
    "id": "l004",
    "name": "Lantai 4",
    "nomor": 4,
    "ruangan": [
     {
      "id": "r008",
      "name": "Ruang Direksi",
      "tipe": "Ruang Eksekutif",
      "kapasitas": 10,
      "assets": [
       {
        "id": "a018",
        "name": "AC VRF Daikin",
        "category": "AC",
        "status": "baik",
        "lastMaintenance": "2025-05-01",
        "serialNumber": "VRF-2024-001",
        "brand": "Daikin",
        "kondisi": 99
       },
       {
        "id": "a019",
        "name": "Video Conference Cisco",
        "category": "Konferensi",
        "status": "baik",
        "lastMaintenance": "2025-04-15",
        "serialNumber": "CIS-2024-001",
        "brand": "Cisco",
        "kondisi": 97
       }
      ]
     },
     {
      "id": "r009",
      "name": "Aula Serbaguna",
      "tipe": "Aula",
      "kapasitas": 100,
      "assets": [
       {
        "id": "a020",
        "name": "Sound System Yamaha",
        "category": "Audio",
        "status": "baik",
        "lastMaintenance": "2025-03-05",
        "serialNumber": "YMH-2023-002",
        "brand": "Yamaha",
        "kondisi": 90
       },
       {
        "id": "a021",
        "name": "Proyektor Benq 4K",
        "category": "Proyektor",
        "status": "baik",
        "lastMaintenance": "2025-01-20",
        "serialNumber": "BNQ-2024-001",
        "brand": "BenQ",
        "kondisi": 94
       },
       {
        "id": "a022",
        "name": "AC Central 10PK",
        "category": "AC",
        "status": "tidakAktif",
        "lastMaintenance": "2024-08-10",
        "serialNumber": "ACN-2019-001",
        "brand": "York",
        "kondisi": 50
       }
      ]
     }
    ]
   }
  ]
 },
 {
  "id": "g002",
  "name": "Gedung Annex",
  "alamat": "Jl. Sudirman No. 3, Jakarta Pusat",
  "penanggungJawab": "Ahmad Fauzi",
  "lantai": [
   {
    "id": "l005",
    "name": "Lantai 1",
    "nomor": 1,
    "ruangan": [
     {
      "id": "r010",
      "name": "Gudang Aset",
      "tipe": "Gudang",
      "kapasitas": 5,
      "assets": [
       {
        "id": "a023",
        "name": "Genset Perkins 100KVA",
        "category": "Genset",
        "status": "baik",
        "lastMaintenance": "2025-04-01",
        "serialNumber": "GNS-2020-001",
        "brand": "Perkins",
        "kondisi": 88
       }
      ]
     },
     {
      "id": "r011",
      "name": "Ruang Training",
      "tipe": "Ruang Pelatihan",
      "kapasitas": 30,
      "assets": [
       {
        "id": "a024",
        "name": "Proyektor Epson EB-W52",
        "category": "Proyektor",
        "status": "baik",
        "lastMaintenance": "2025-03-25",
        "serialNumber": "EPS-2024-008",
        "brand": "Epson",
        "kondisi": 92
       },
       {
        "id": "a025",
        "name": "AC Daikin 2PK",
        "category": "AC",
        "status": "baik",
        "lastMaintenance": "2025-02-20",
        "serialNumber": "DAI-2023-009",
        "brand": "Daikin",
        "kondisi": 91
       }
      ]
     }
    ]
   },
   {
    "id": "l006",
    "name": "Lantai 2",
    "nomor": 2,
    "ruangan": [
     {
      "id": "r012",
      "name": "Ruang Finance",
      "tipe": "Ruang Kerja",
      "kapasitas": 20,
      "assets": [
       {
        "id": "a026",
        "name": "Brankas Chubb",
        "category": "Keamanan",
        "status": "baik",
        "lastMaintenance": "2025-01-10",
        "serialNumber": "CHB-2020-001",
        "brand": "Chubb",
        "kondisi": 100
       },
       {
        "id": "a027",
        "name": "Printer Epson L3250",
        "category": "Printer",
        "status": "maintenance",
        "lastMaintenance": "2025-04-28",
        "serialNumber": "EPS-2022-015",
        "brand": "Epson",
        "kondisi": 60
       }
      ]
     }
    ]
   }
  ]
 }
] 

export const seedMaintenance: Maintenance[] = [
 {
  "id": "m001",
  "assetId": "a003",
  "deskripsi": "Layar berkedip, perlu kalibrasi dan pengecekan panel",
  "status": "proses",
  "tanggal": "2025-05-15",
  "teknisi": "Rudi Teknisi",
  "biaya": 500000
 },
 {
  "id": "m002",
  "assetId": "a011",
  "deskripsi": "Freon habis, perlu pengisian ulang dan pembersihan filter",
  "status": "menunggu",
  "tanggal": "2025-05-18",
  "teknisi": "Budi Teknisi",
  "biaya": 350000
 },
 {
  "id": "m003",
  "assetId": "a001",
  "deskripsi": "Service rutin 3 bulanan, pembersihan filter dan kondensor",
  "status": "selesai",
  "tanggal": "2025-03-10",
  "teknisi": "Rudi Teknisi",
  "biaya": 200000
 },
 {
  "id": "m004",
  "assetId": "a016",
  "deskripsi": "TV mati total, perlu penggantian power supply board",
  "status": "menunggu",
  "tanggal": "2025-05-20",
  "teknisi": "Belum ditugaskan",
  "biaya": 0
 },
 {
  "id": "m005",
  "assetId": "a027",
  "deskripsi": "Paper jam, perlu pembersihan roller dan head cleaning",
  "status": "proses",
  "tanggal": "2025-05-19",
  "teknisi": "Agus Teknisi",
  "biaya": 150000
 },
 {
  "id": "m006",
  "assetId": "a008",
  "deskripsi": "Penggantian toner dan service rutin",
  "status": "selesai",
  "tanggal": "2025-03-20",
  "teknisi": "Agus Teknisi",
  "biaya": 450000
 }
] 

export const seedLaporan: Laporan[] = [
 {
  "id": "lk001",
  "assetId": "a007",
  "deskripsi": "Lampu mati di sudut kanan lobby, perlu diganti segera",
  "pelapor": "Sari Dewi",
  "tanggal": "2025-05-16",
  "prioritas": "sedang",
  "status": "baru"
 },
 {
  "id": "lk002",
  "assetId": "a016",
  "deskripsi": "TV tidak bisa dinyalakan, perlu penanganan segera",
  "pelapor": "Budi Santoso",
  "tanggal": "2025-05-19",
  "prioritas": "tinggi",
  "status": "ditindak"
 },
 {
  "id": "lk003",
  "assetId": "a011",
  "deskripsi": "AC tidak dingin, ruangan terasa panas sejak pagi",
  "pelapor": "Sari Dewi",
  "tanggal": "2025-05-18",
  "prioritas": "tinggi",
  "status": "ditindak"
 },
 {
  "id": "lk004",
  "assetId": "a003",
  "deskripsi": "Layar berkedip saat digunakan untuk presentasi",
  "pelapor": "Budi Santoso",
  "tanggal": "2025-05-14",
  "prioritas": "sedang",
  "status": "ditindak"
 }
]
