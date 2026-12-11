"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import { advantages, orderSteps } from "@/lib/data/content";
import { generalFaqs } from "@/lib/data/faqs";
import {
  countServicesByCategory,
  getActiveServices,
  getFeaturedServices,
  serviceCategories,
} from "@/lib/data/services";

/* ------------------------------------------------------------------ */
/*  Data yang dipakai untuk tekstur kartu 3D (dari katalog aplikasi)  */
/* ------------------------------------------------------------------ */

const PAL: [string, string][] = [
  ["#216cd3", "#0f3a73"],
  ["#3d86dc", "#1a57a8"],
  ["#5aa0e8", "#2762ad"],
  ["#2f7ad6", "#154a8e"],
];

interface CardData {
  t: string;
  d: string;
  l1?: string;
  v1?: string;
  l2?: string;
  v2?: string;
  big?: string;
  kicker?: string;
  badges?: string[];
  ty?: number;
  c: [string, string];
}

const CATS: CardData[] = serviceCategories
  .filter((c) => c.isActive)
  .slice(0, 4)
  .map((c, i) => ({
    t: c.name,
    d: c.description,
    l1: "Kategori",
    v1: `${countServicesByCategory(c.id)} layanan`,
    kicker: String(i + 1).padStart(2, "0"),
    c: PAL[i % PAL.length],
  }));

const formatRp = (n: number) =>
  "Rp" + new Intl.NumberFormat("id-ID").format(n);

const featuredForCards = (() => {
  const featured = getFeaturedServices();
  if (featured.length >= 4) return featured.slice(0, 4);
  return getActiveServices().slice(0, 4);
})();

const SVCS: CardData[] = featuredForCards.map((s, i) => {
  const label =
    s.pricingType === "per_page"
      ? "Per halaman"
      : s.pricingType === "per_word"
        ? "Per kata"
        : "Harga";
  const badges: string[] = [];
  if (s.isFeatured) badges.push("Unggulan");
  return {
    t: s.name,
    d: s.shortDescription,
    l1: label,
    v1: s.basePrice > 0 ? formatRp(s.basePrice) : "Penawaran khusus",
    l2: "Estimasi",
    v2: s.estimatedDuration,
    badges,
    c: PAL[i % PAL.length],
  };
});

const STEPS = orderSteps.slice(0, 4).map((s) => [s.title, s.description] as const);
const FEATS = advantages.map((a) => [a.title, a.description] as const);
const FAQ = generalFaqs.map((f) => [f.question, f.answer] as const);

/* ------------------------------------------------------------------ */
/*  Komponen                                                           */
/* ------------------------------------------------------------------ */

const NS = 8;
const C = (k: number) => k / (NS - 1);
const sm = (x: number) => 1 / (1 + Math.exp(-x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function HomeExperience() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const counterRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLSpanElement>(null);
  const dotsRef = useRef<HTMLDivElement>(null);
  const sceneElsRef = useRef<(HTMLElement | null)[]>([]);
  const menuRef = useRef<HTMLUListElement>(null);
  const stepListRef = useRef<HTMLUListElement>(null);
  const featListRef = useRef<HTMLUListElement>(null);
  const faqListRef = useRef<HTMLUListElement>(null);

  const [past, setPast] = useState(false);
  const [activeFaq, setActiveFaq] = useState<number>(-1);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    let disposed = false;

    /* Kualitas adaptif berdasar kemampuan perangkat (bukan user-agent):
       perangkat kelas bawah memakai pixel ratio dan pengali kualitas yang
       lebih rendah agar animasi tetap lancar. */
    const cores = navigator.hardwareConcurrency || 8;
    const deviceMemory =
      (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 8;
    const lowPower =
      cores <= 4 || deviceMemory <= 4 || Math.min(innerWidth, innerHeight) < 820;
    const dprCap = lowPower ? 1.5 : 2;

    let renderer: THREE.WebGLRenderer | null = null;
    let ok = true;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: cores > 4,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      ok = false;
    }

    if (!ok || !renderer) {
      // Fallback tanpa WebGL: scene ditumpuk biasa.
      stage.style.height = "auto";
      const pin = stage.querySelector(".pin") as HTMLElement | null;
      if (pin) pin.style.cssText = "position:static;height:auto;pointer-events:auto";
      sceneElsRef.current.forEach((el) => {
        if (!el) return;
        el.style.position = "relative";
        el.style.opacity = "1";
        el.style.visibility = "visible";
        el.style.padding = "100px 20px 10px";
      });
      return;
    }

    let scene: THREE.Scene, camera: THREE.PerspectiveCamera;
    let ribbon: THREE.Group, dots: THREE.Points;
    let shadowTex: THREE.CanvasTexture, veil: THREE.Mesh;
    const G: Record<string, THREE.Group> = {};
    interface CardItem {
      mesh: THREE.Mesh;
      sh: THREE.Mesh | null;
      w: number;
      hov: number;
      hv: boolean;
      click: (() => void) | null;
      x?: number;
      z?: number;
      i?: number;
      top?: number;
      th?: number;
      on?: number;
    }
    const items: CardItem[] = [];

    const Y = { t: -30, st: -62, rg: -94, fq: -126, r2: -158 };
    const look = new THREE.Vector3();
    const camPos = new THREE.Vector3();
    const camOff = new THREE.Vector3();

    /* ---------- helpers canvas texture ---------- */
    const rr = (
      c: CanvasRenderingContext2D,
      x: number,
      y: number,
      w: number,
      h: number,
      r: number,
    ) => {
      c.beginPath();
      c.moveTo(x + r, y);
      c.arcTo(x + w, y, x + w, y + h, r);
      c.arcTo(x + w, y + h, x, y + h, r);
      c.arcTo(x, y + h, x, y, r);
      c.arcTo(x, y, x + w, y, r);
      c.closePath();
    };
    const wrap = (
      c: CanvasRenderingContext2D,
      t: string,
      x: number,
      y: number,
      mw: number,
      lh: number,
      max?: number,
    ) => {
      const w = t.split(" ");
      let l = "";
      let n = 0;
      for (let i = 0; i < w.length; i++) {
        const tt = l ? l + " " + w[i] : w[i];
        if (c.measureText(tt).width > mw && l) {
          c.fillText(l, x, y);
          y += lh;
          l = w[i];
          n++;
          if (max && n >= max) return y;
        } else l = tt;
      }
      c.fillText(l, x, y);
      return y + lh;
    };
    const tex = (cv: HTMLCanvasElement) => {
      const t = new THREE.CanvasTexture(cv);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      return t;
    };

    const cardTexture = (d: CardData) => {
      const W = 600;
      const H = 840;
      const cv = document.createElement("canvas");
      cv.width = W;
      cv.height = H;
      const c = cv.getContext("2d")!;
      const g = c.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, d.c[0]);
      g.addColorStop(1, d.c[1]);
      rr(c, 0, 0, W, H, 46);
      c.fillStyle = g;
      c.fill();
      c.save();
      rr(c, 0, 0, W, H, 46);
      c.clip();
      const hl = c.createLinearGradient(0, 0, 0, H * 0.5);
      hl.addColorStop(0, "rgba(255,255,255,.22)");
      hl.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = hl;
      c.fillRect(0, 0, W, H);
      c.restore();
      c.fillStyle = "#fff";
      c.textBaseline = "alphabetic";
      let x = 44;
      const y = 88;
      c.font = "700 25px Inter,sans-serif";
      (d.badges || []).forEach((b) => {
        const w = c.measureText(b.toUpperCase()).width + 34;
        c.fillStyle = "rgba(255,255,255,.25)";
        rr(c, x, y - 36, w, 52, 26);
        c.fill();
        c.fillStyle = "#fff";
        c.fillText(b.toUpperCase(), x + 17, y);
        x += w + 10;
      });
      if (d.kicker) {
        c.font = "700 24px Inter,sans-serif";
        c.globalAlpha = 0.85;
        c.fillText(d.kicker.toUpperCase(), 44, y);
        c.globalAlpha = 1;
      }
      c.fillStyle = "#fff";
      c.font = "700 56px Inter,sans-serif";
      const yy = wrap(c, d.t, 44, d.ty || 300, W - 88, 62, 4);
      c.font = "500 29px Inter,sans-serif";
      c.globalAlpha = 0.92;
      wrap(c, d.d, 44, yy + 14, W - 88, 41, 6);
      c.globalAlpha = 1;
      if (d.big) {
        c.font = "700 190px Inter,sans-serif";
        c.globalAlpha = 0.92;
        c.fillText(d.big, 38, H - 52);
        c.globalAlpha = 1;
      } else if (d.l1) {
        c.fillStyle = "rgba(255,255,255,.4)";
        c.fillRect(44, H - 176, W - 88, 2);
        c.fillStyle = "#fff";
        c.font = "500 26px Inter,sans-serif";
        c.globalAlpha = 0.8;
        c.fillText(d.l1, 44, H - 128);
        c.globalAlpha = 1;
        c.font = "700 46px Inter,sans-serif";
        c.fillText(d.v1 || "", 44, H - 72);
        if (d.l2) {
          c.font = "500 24px Inter,sans-serif";
          c.globalAlpha = 0.8;
          c.textAlign = "right";
          c.fillText(d.l2, W - 44, H - 128);
          c.globalAlpha = 1;
          c.font = "700 30px Inter,sans-serif";
          c.fillText(d.v2 || "", W - 44, H - 76);
          c.textAlign = "left";
        }
      }
      return tex(cv);
    };

    const faqTexture = (i: number, q: string) => {
      const W = 1040;
      const H = 210;
      const cv = document.createElement("canvas");
      cv.width = W;
      cv.height = H;
      const c = cv.getContext("2d")!;
      const p = PAL[i % 4];
      const g = c.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, p[0]);
      g.addColorStop(1, p[1]);
      rr(c, 0, 0, W, H, 40);
      c.fillStyle = g;
      c.fill();
      c.save();
      rr(c, 0, 0, W, H, 40);
      c.clip();
      const hl = c.createLinearGradient(0, 0, 0, H);
      hl.addColorStop(0, "rgba(255,255,255,.2)");
      hl.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = hl;
      c.fillRect(0, 0, W, H);
      c.restore();
      c.fillStyle = "#fff";
      c.globalAlpha = 0.8;
      c.font = "700 34px Inter,sans-serif";
      c.fillText("0" + (i + 1), 46, 116);
      c.globalAlpha = 1;
      c.font = "700 46px Inter,sans-serif";
      const lines: string[] = [];
      const w = q.split(" ");
      let l = "";
      w.forEach((x) => {
        const t = l ? l + " " + x : x;
        if (c.measureText(t).width > 760 && l) {
          lines.push(l);
          l = x;
        } else l = t;
      });
      lines.push(l);
      const y0 = lines.length > 1 ? 96 : 118;
      lines.forEach((s, k) => c.fillText(s, 150, y0 + k * 56));
      c.font = "500 70px Inter,sans-serif";
      c.textAlign = "right";
      c.fillText("+", W - 48, 124);
      return tex(cv);
    };

    const screenTexture = () => {
      const W = 1400;
      const H = 900;
      const cv = document.createElement("canvas");
      cv.width = W;
      cv.height = H;
      const c = cv.getContext("2d")!;
      c.fillStyle = "#eff4fb";
      c.fillRect(0, 0, W, H);
      c.fillStyle = "#e2ecf8";
      c.fillRect(0, 0, 270, H);
      c.fillStyle = "#0f2f5c";
      c.font = "700 40px Inter,sans-serif";
      c.fillText("AS", 36, 70);
      ["Beranda", "Layanan", "Pesanan", "Pembayaran", "Dokumen", "Hasil"].forEach(
        (t, i) => {
          const y = 170 + i * 66;
          if (i === 2) {
            c.fillStyle = "#0f2f5c";
            rr(c, 22, y - 34, 226, 52, 14);
            c.fill();
            c.fillStyle = "#fff";
          } else c.fillStyle = "#516787";
          c.font = "500 24px Inter,sans-serif";
          c.fillText(t, 46, y);
        },
      );
      c.fillStyle = "#0f2f5c";
      c.font = "700 38px Inter,sans-serif";
      c.fillText("Dashboard", 320, 76);
      c.fillStyle = "#516787";
      c.font = "600 20px Inter,sans-serif";
      c.fillText("STATUS PESANAN", 320, 150);
      c.fillStyle = "#fff";
      rr(c, 320, 176, 1030, 640, 30);
      c.fill();
      c.strokeStyle = "rgba(12,35,64,.1)";
      c.lineWidth = 2;
      c.stroke();
      c.fillStyle = "#516787";
      c.font = "600 20px Inter,sans-serif";
      c.fillText("CONTOH TAMPILAN  ·  NOMOR PESANAN", 366, 246);
      c.fillStyle = "#0f2f5c";
      c.font = "700 62px Inter,sans-serif";
      c.fillText("ORD-20261211-0001", 366, 322);
      c.fillStyle = "#216cd3";
      rr(c, 1130, 262, 170, 58, 29);
      c.fill();
      c.fillStyle = "#fff";
      c.font = "700 24px Inter,sans-serif";
      c.fillText("Dibayar", 1167, 300);
      const st = ["Pesanan dibuat", "Pembayaran terverifikasi", "Pengerjaan dokumen", "Hasil dikirim"];
      const x0 = 392;
      const gap = 300;
      const y0 = 480;
      c.strokeStyle = "rgba(12,35,64,.15)";
      c.lineWidth = 6;
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo(x0 + gap * 3, y0);
      c.stroke();
      c.strokeStyle = "#216cd3";
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo(x0 + gap * 2, y0);
      c.stroke();
      st.forEach((s, i) => {
        const x = x0 + i * gap;
        const done = i < 2;
        const cur = i === 2;
        c.fillStyle = done ? "#216cd3" : cur ? "#fff" : "#d8e4f2";
        c.beginPath();
        c.arc(x, y0, 24, 0, 7);
        c.fill();
        if (cur) {
          c.strokeStyle = "#216cd3";
          c.lineWidth = 7;
          c.stroke();
        }
        if (done) {
          c.strokeStyle = "#fff";
          c.lineWidth = 6;
          c.beginPath();
          c.moveTo(x - 9, y0);
          c.lineTo(x - 2, y0 + 8);
          c.lineTo(x + 10, y0 - 8);
          c.stroke();
        }
        c.fillStyle = i <= 2 ? "#0f2f5c" : "#7d8fa6";
        c.font = "600 24px Inter,sans-serif";
        const w = c.measureText(s).width;
        wrap(c, s, x - Math.min(w, 150) / 2, y0 + 78, 170, 30, 2);
      });
      c.fillStyle = "#e2ecf8";
      c.fillRect(366, 676, 938, 2);
      c.fillStyle = "#516787";
      c.font = "500 24px Inter,sans-serif";
      c.fillText("Estimasi selesai", 366, 740);
      c.fillStyle = "#0f2f5c";
      c.font = "700 34px Inter,sans-serif";
      c.fillText("1 – 2 hari kerja", 366, 786);
      return tex(cv);
    };

    const shadowTexture = () => {
      const cv = document.createElement("canvas");
      cv.width = cv.height = 128;
      const c = cv.getContext("2d")!;
      const g = c.createRadialGradient(64, 64, 10, 64, 64, 62);
      g.addColorStop(0, "rgba(0,0,0,.55)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g;
      c.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(cv);
    };

    const roundedSlab = (w: number, h: number, r: number, depth: number) => {
      const s = new THREE.Shape();
      const x = -w / 2;
      const y = -h / 2;
      s.moveTo(x + r, y);
      s.lineTo(x + w - r, y);
      s.quadraticCurveTo(x + w, y, x + w, y + r);
      s.lineTo(x + w, y + h - r);
      s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      s.lineTo(x + r, y + h);
      s.quadraticCurveTo(x, y + h, x, y + h - r);
      s.lineTo(x, y + r);
      s.quadraticCurveTo(x, y, x + r, y);
      const g = new THREE.ExtrudeGeometry(s, {
        depth,
        bevelEnabled: true,
        bevelThickness: 0.05,
        bevelSize: 0.05,
        bevelSegments: 3,
        curveSegments: 14,
      });
      g.rotateX(-Math.PI / 2);
      return g;
    };
    const slab = (
      group: THREE.Group,
      w: number,
      h: number,
      r: number,
      depth: number,
      color: number,
      y = 0,
    ) => {
      const m = new THREE.Mesh(
        roundedSlab(w, h, r, depth),
        new THREE.MeshStandardMaterial({ color, roughness: 0.6 }),
      );
      m.position.y = y;
      group.add(m);
      return m;
    };
    const tickDots = (group: THREE.Group, nx: number, nz: number, sx: number) => {
      const pts: number[] = [];
      for (let i = -nx; i <= nx; i++)
        for (let j = -nz; j <= nz; j++) {
          if (Math.abs(i) < nx - 1 && Math.abs(j) < nz - 1) continue;
          pts.push(i * sx, 0.02, j * sx);
        }
      const pg = new THREE.BufferGeometry();
      pg.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
      group.add(
        new THREE.Points(pg, new THREE.PointsMaterial({ color: 0x8fa6c4, size: 0.07 })),
      );
    };

    const mkCard = (
      group: THREE.Group,
      map: THREE.Texture,
      w: number,
      h: number,
      o: { hv?: boolean; noShadow?: boolean; click?: () => void } = {},
    ) => {
      const m = new THREE.MeshStandardMaterial({
        map,
        transparent: true,
        roughness: 0.5,
        side: THREE.FrontSide,
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
      mesh.rotation.order = "YXZ";
      let sh: THREE.Mesh | null = null;
      if (!o.noShadow) {
        sh = new THREE.Mesh(
          new THREE.PlaneGeometry(w * 1.5, h * 1.35),
          new THREE.MeshBasicMaterial({
            map: shadowTex,
            transparent: true,
            depthWrite: false,
            opacity: 0,
          }),
        );
        sh.rotation.x = -Math.PI / 2;
        group.add(sh);
      }
      group.add(mesh);
      const it: CardItem = {
        mesh,
        sh,
        w: 0,
        hov: 0,
        hv: !!o.hv,
        click: o.click || null,
      };
      mesh.userData.item = it;
      items.push(it);
      return it;
    };

    /* ---------- ribbon (hero + finale) ---------- */
    const GATES = [-8.4, -2.8, 2.8, 8.4];
    const GN = ["Pesanan dibuat", "Pembayaran terverifikasi", "Pengerjaan dokumen", "Hasil dikirim"];
    const PX0 = -11.2;
    const PX1 = 11.2;
    const NDOC = 5;
    const DL = [
      0.62, 0.94, 0.9, 0.96, 0.82, 0.94, 0.7, 0, 0.95, 0.88, 0.93, 0.78, 0.96, 0.9, 0.55, 0,
      0.92, 0.85, 0.94, 0.6,
    ];

    const docTexture = (st: number) => {
      const W = 420;
      const H = 590;
      const cv = document.createElement("canvas");
      cv.width = W;
      cv.height = H;
      const c = cv.getContext("2d")!;
      c.fillStyle = "#fff";
      rr(c, 0, 0, W, H, 22);
      c.fill();
      c.strokeStyle = "rgba(12,35,64,.08)";
      c.lineWidth = 2;
      rr(c, 1, 1, W - 2, H - 2, 22);
      c.stroke();
      c.fillStyle = "rgba(12,35,64,.62)";
      c.fillRect(30, 52, 170, 13);
      c.fillStyle = "rgba(12,35,64,.3)";
      c.fillRect(30, 76, 110, 7);
      if (st >= 1) {
        c.fillStyle = "rgba(12,35,64,.08)";
        rr(c, W - 200, 34, 170, 34, 17);
        c.fill();
        c.fillStyle = "#516787";
        c.font = "600 15px Inter,sans-serif";
        c.textAlign = "center";
        c.fillText("ORD-20261211-0001", W - 115, 56);
        c.textAlign = "left";
      }
      let y = 118;
      DL.forEach((l, i) => {
        if (l > 0) {
          if (st >= 3 && (i % 3 === 1 || i % 5 === 0)) {
            c.fillStyle = i % 2 ? "rgba(33,108,211,.28)" : "rgba(90,160,232,.4)";
            rr(c, 24, y - 5, (W - 60) * l + 12, 18, 4);
            c.fill();
          }
          c.fillStyle = "rgba(12,35,64,.34)";
          c.fillRect(30, y, (W - 60) * l, 7);
        }
        y += l > 0 ? 19 : 14;
      });
      if (st >= 2) {
        c.save();
        c.translate(W - 118, H - 150);
        c.rotate(-0.18);
        c.strokeStyle = "#216cd3";
        c.lineWidth = 5;
        rr(c, -78, -28, 156, 56, 12);
        c.stroke();
        c.fillStyle = "#216cd3";
        c.font = "700 28px Inter,sans-serif";
        c.textAlign = "center";
        c.fillText("DIBAYAR", 0, 10);
        c.restore();
      }
      if (st >= 2) {
        const qx = 34;
        const qy = H - 170;
        c.fillStyle = "#0f2f5c";
        for (let i = 0; i < 7; i++)
          for (let j = 0; j < 7; j++) {
            if (((i * 7 + j) * 5 + i) % 3 === 0 || (i === 0 && j < 3) || (j === 0 && i < 3))
              c.fillRect(qx + i * 9, qy + j * 9, 7, 7);
          }
      }
      if (st >= 4) {
        c.fillStyle = "#216cd3";
        c.fillRect(0, H - 76, W, 76);
        c.fillStyle = "#fff";
        c.font = "700 24px Inter,sans-serif";
        c.textAlign = "left";
        c.fillText("HASIL DIKIRIM", 78, H - 30);
        c.beginPath();
        c.arc(44, H - 38, 20, 0, 7);
        c.fill();
        c.strokeStyle = "#216cd3";
        c.lineWidth = 5;
        c.beginPath();
        c.moveTo(35, H - 38);
        c.lineTo(42, H - 30);
        c.lineTo(54, H - 46);
        c.stroke();
        c.globalCompositeOperation = "destination-in";
        rr(c, 0, 0, W, H, 22);
        c.fill();
      }
      return tex(cv);
    };

    const gateLabelTexture = (i: number, txt: string) => {
      const W = 640;
      const H = 130;
      const cv = document.createElement("canvas");
      cv.width = W;
      cv.height = H;
      const c = cv.getContext("2d")!;
      c.fillStyle = "rgba(255,255,255,.94)";
      rr(c, 6, 6, W - 12, H - 12, 50);
      c.fill();
      const g = c.createLinearGradient(0, 0, H, H);
      g.addColorStop(0, PAL[i][0]);
      g.addColorStop(1, PAL[i][1]);
      c.fillStyle = g;
      c.beginPath();
      c.arc(65, H / 2, 40, 0, 7);
      c.fill();
      c.fillStyle = "#fff";
      c.font = "700 38px Inter,sans-serif";
      c.textAlign = "center";
      c.fillText("0" + (i + 1), 65, H / 2 + 13);
      c.fillStyle = "#0f2f5c";
      c.font = "700 38px Inter,sans-serif";
      c.textAlign = "left";
      c.fillText(txt, 130, H / 2 + 13);
      return tex(cv);
    };

    const chevTexture = () => {
      const cv = document.createElement("canvas");
      cv.width = 64;
      cv.height = 64;
      const c = cv.getContext("2d")!;
      c.strokeStyle = "rgba(33,108,211,.85)";
      c.lineWidth = 7;
      c.lineCap = "round";
      c.lineJoin = "round";
      c.beginPath();
      c.moveTo(20, 14);
      c.lineTo(40, 32);
      c.lineTo(20, 50);
      c.stroke();
      const t = new THREE.CanvasTexture(cv);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(22, 1);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };

    const buildRibbon = () => {
      const grp = new THREE.Group();
      const inner = new THREE.Group();
      inner.rotation.y = -0.4;
      grp.add(inner);
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(24, 0.08, 1.7),
        new THREE.MeshStandardMaterial({ color: 0xdfe9f6, roughness: 0.7 }),
      );
      strip.position.set(0, -2.12, 0);
      inner.add(strip);
      const belt = new THREE.Mesh(
        new THREE.PlaneGeometry(24, 1.3),
        new THREE.MeshBasicMaterial({
          map: chevTexture(),
          transparent: true,
          depthWrite: false,
          opacity: 0.95,
        }),
      );
      belt.rotation.x = -Math.PI / 2;
      belt.position.y = -2.06;
      inner.add(belt);
      const rings: THREE.Mesh[] = [];
      const labels: THREE.Mesh[] = [];
      GATES.forEach((x, i) => {
        const rm = new THREE.MeshStandardMaterial({
          color: PAL[i][0] as unknown as number,
          emissive: PAL[i][0] as unknown as number,
          emissiveIntensity: 0.3,
          roughness: 0.4,
        });
        const ring = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.085, 14, 72), rm);
        ring.rotation.y = Math.PI / 2;
        ring.position.set(x, 0.3, 0);
        inner.add(ring);
        rings.push(ring);
        const r2 = new THREE.Mesh(
          new THREE.TorusGeometry(1.95, 0.03, 10, 64),
          new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 }),
        );
        r2.rotation.y = Math.PI / 2;
        r2.position.set(x, 0.3, 0);
        inner.add(r2);
        const pad = new THREE.Mesh(
          new THREE.CircleGeometry(2.7, 40),
          new THREE.MeshBasicMaterial({
            map: shadowTex,
            transparent: true,
            opacity: 0.4,
            depthWrite: false,
          }),
        );
        pad.rotation.x = -Math.PI / 2;
        pad.position.set(x, -2.04, 0);
        inner.add(pad);
        const lab = new THREE.Mesh(
          new THREE.PlaneGeometry(3.7, 0.75),
          new THREE.MeshBasicMaterial({
            map: gateLabelTexture(i, GN[i]),
            transparent: true,
            toneMapped: false,
          }),
        );
        lab.position.set(x, 3.05, 0);
        lab.rotation.y = 0.4;
        inner.add(lab);
        labels.push(lab);
      });
      const dt = [0, 1, 2, 3, 4].map(docTexture);
      const docs: THREE.Mesh[] = [];
      for (let i = 0; i < NDOC; i++) {
        const m = new THREE.Mesh(
          new THREE.PlaneGeometry(1.8, 2.52),
          new THREE.MeshStandardMaterial({
            map: dt[0],
            transparent: true,
            roughness: 0.8,
            side: THREE.DoubleSide,
          }),
        );
        m.rotation.order = "YXZ";
        inner.add(m);
        docs.push(m);
      }
      grp.userData = { belt, rings, labels, docs, dt };
      return grp;
    };

    /* Array bantu agar tidak mengalokasikan objek baru tiap frame. */
    const ribbonGlow = [0, 0, 0, 0];

    const updateRibbon = (t: number) => {
      const u = ribbon.userData as {
        belt: THREE.Mesh;
        rings: THREE.Mesh[];
        labels: THREE.Mesh[];
        docs: THREE.Mesh[];
        dt: THREE.Texture[];
      };
      const glow = ribbonGlow;
      glow[0] = glow[1] = glow[2] = glow[3] = 0;
      (u.belt.material as THREE.MeshBasicMaterial).map!.offset.x = -(t * 0.3) % 1;
      u.docs.forEach((m, i) => {
        const s = (t * 0.05 + i / NDOC) % 1;
        const x = lerp(PX0, PX1, s);
        let st = 0;
        GATES.forEach((g, j) => {
          if (x > g) st = j + 1;
          glow[j] = Math.max(glow[j], Math.exp(-Math.pow(x - g, 2) / 1.1));
        });
        const mmat = m.material as THREE.MeshStandardMaterial;
        if (mmat.map !== u.dt[st]) mmat.map = u.dt[st];
        const a = sm(s / 0.05) * (1 - sm((s - 0.95) / 0.05));
        m.position.set(x, 0.35 + Math.sin(t * 1.4 + i * 2) * 0.13, 0);
        m.rotation.set(
          Math.sin(t * 0.8 + i) * 0.05,
          0.25 + Math.sin(t * 0.7 + i) * 0.07,
          Math.sin(t * 1.1 + i) * 0.04,
        );
        (m.material as THREE.MeshStandardMaterial).opacity = a;
        m.scale.setScalar(0.85 + 0.15 * a);
      });
      u.rings.forEach((r, j) => {
        const rm = r.material as THREE.MeshStandardMaterial;
        rm.emissiveIntensity = 0.3 + 1.3 * glow[j];
        r.scale.setScalar(1 + 0.05 * glow[j]);
      });
      u.labels.forEach((l, j) => {
        l.position.y = 3.05 + glow[j] * 0.15;
      });
    };

    /* ---------- build worlds ---------- */
    const POS_A = [
      [-2.9, -1.7],
      [-0.2, -2.2],
      [-2.0, 1.5],
      [0.9, 1.0],
    ];
    const POS_B = [
      [-4.1, -0.6],
      [-1.4, 0.5],
      [1.3, -0.6],
      [4.0, 0.5],
    ];

    const buildTablet = () => {
      const g = (G.t = new THREE.Group());
      g.position.y = Y.t;
      g.rotation.y = 0.2;
      slab(g, 12.6, 8.6, 1.0, 0.3, 0xe6eef9);
      slab(g, 13.6, 9.6, 1.3, 0.12, 0xd2ddec, -0.1);
      const sc = new THREE.Mesh(
        new THREE.PlaneGeometry(11.8, 7.62),
        new THREE.MeshBasicMaterial({ map: screenTexture(), toneMapped: false }),
      );
      sc.rotation.x = -Math.PI / 2;
      sc.position.y = 0.355;
      g.add(sc);
      veil = new THREE.Mesh(
        new THREE.PlaneGeometry(11.8, 7.62),
        new THREE.MeshBasicMaterial({
          color: 0xe8f0fb,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        }),
      );
      veil.rotation.x = -Math.PI / 2;
      veil.position.y = 0.37;
      g.add(veil);
      tickDots(g, 9, 7, 1.1);
      CATS.forEach((d, i) => {
        const it = mkCard(g, cardTexture(d), 2.15, 3.0);
        it.x = POS_A[i][0];
        it.z = POS_A[i][1];
        it.i = i;
      });
      SVCS.forEach((d, i) => {
        const it = mkCard(g, cardTexture(d), 2.15, 3.0, { hv: true });
        it.x = POS_B[i][0];
        it.z = POS_B[i][1];
        it.i = i;
      });
      scene.add(g);
    };

    const buildSteps = () => {
      const g = (G.st = new THREE.Group());
      g.position.y = Y.st;
      g.rotation.y = 0.2;
      slab(g, 16, 8.6, 1.0, 0.3, 0xe6eef9);
      slab(g, 17, 9.6, 1.3, 0.12, 0xd2ddec, -0.1);
      tickDots(g, 10, 7, 1.1);
      STEPS.forEach((s, i) => {
        const x = -4.4 + i * 2.95;
        const z = 1.4 - i * 1.0;
        const hgt = 0.5 + i * 0.7;
        const b = slab(g, 2.7, 2.7, 0.4, hgt, 0xdbe6f4, 0.3);
        b.position.x = x;
        b.position.z = z;
        const d: CardData = {
          t: s[0],
          d: s[1],
          kicker: "Langkah 0" + (i + 1),
          big: "0" + (i + 1),
          c: PAL[i],
          ty: 210,
        };
        const it = mkCard(g, cardTexture(d), 2.2, 3.08, { hv: true });
        it.x = x;
        it.z = z;
        it.top = 0.3 + hgt + 0.1;
        it.i = i;
      });
      scene.add(g);
    };

    let ringRot: THREE.Group;
    const buildRing = () => {
      const g = (G.rg = new THREE.Group());
      g.position.y = Y.rg;
      const ped = new THREE.Mesh(
        new THREE.CylinderGeometry(4.6, 4.8, 0.34, 72),
        new THREE.MeshStandardMaterial({ color: 0xe6eef9, roughness: 0.6 }),
      );
      ped.position.y = 0.17;
      g.add(ped);
      const rim = new THREE.Mesh(
        new THREE.CylinderGeometry(5.2, 5.4, 0.16, 72),
        new THREE.MeshStandardMaterial({ color: 0xd2ddec, roughness: 0.7 }),
      );
      rim.position.y = 0.05;
      g.add(rim);
      const disc = new THREE.Mesh(
        new THREE.CircleGeometry(3.6, 48),
        new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          opacity: 0.5,
          depthWrite: false,
        }),
      );
      disc.rotation.x = -Math.PI / 2;
      disc.position.y = 0.36;
      disc.scale.set(1.5, 1.5, 1);
      g.add(disc);
      ringRot = new THREE.Group();
      ringRot.position.y = 0.36 + 2.0;
      g.add(ringRot);
      FEATS.forEach((f, i) => {
        const d: CardData = {
          t: f[0],
          d: f[1],
          kicker: "Keunggulan 0" + (i + 1),
          big: "0" + (i + 1),
          c: PAL[i],
          ty: 210,
        };
        const it = mkCard(ringRot, cardTexture(d), 2.5, 3.5, { noShadow: true });
        const th = (i * Math.PI) / 3;
        it.th = th;
        it.mesh.position.set(Math.sin(th) * 4.3, 0, Math.cos(th) * 4.3);
        it.mesh.rotation.y = th;
      });
      scene.add(g);
    };

    let faqManual = -1;
    let faqManualP = 0;
    const buildFaq = () => {
      const g = (G.fq = new THREE.Group());
      g.position.y = Y.fq;
      g.rotation.y = 0.2;
      slab(g, 12.6, 8.6, 1.0, 0.3, 0xe6eef9);
      slab(g, 13.6, 9.6, 1.3, 0.12, 0xd2ddec, -0.1);
      tickDots(g, 9, 7, 1.1);
      FAQ.forEach((f, i) => {
        const it = mkCard(g, faqTexture(i, f[0]), 5.3, 1.07, {
          hv: true,
          click: () => {
            faqManual = i;
            faqManualP = cur;
          },
        });
        it.x = -0.6;
        it.z = -2.9 + i * 1.14;
        it.i = i;
        (it.mesh.material as THREE.MeshStandardMaterial).emissive = new THREE.Color(0xffffff);
        (it.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0;
      });
      scene.add(g);
    };

    /* ---------- camera path ---------- */
    const CAM: [number[], number[]][] = [
      [[0, 0, 17], [0, -0.05, 0]],
      [[5.5, Y.t + 9.5, 11.5], [-3.4, Y.t + 0.3, 0.8]],
      [[4.2, Y.t + 7.2, 8.6], [-0.5, Y.t + 0.6, 0.2]],
      [[2.4, Y.t + 10.5, 6.8], [-2.6, Y.t + 0.2, 0.4]],
      [[7.5, Y.st + 10.5, 17], [-1.4, Y.st + 1.2, 0.2]],
      [[0, Y.rg + 6, 16], [-4.2, Y.rg + 2.4, 0]],
      [[5.5, Y.fq + 9.5, 11.5], [-3.4, Y.fq + 0.3, 0.8]],
      [[0, Y.r2 - 1, 17], [0, Y.r2 - 3.4, 0]],
    ];
    const KF: { t: number; p: number[]; l: number[] }[] = [];
    CAM.forEach((c, k) => {
      const a = k === 0 ? 0 : C(k) - 0.04;
      const b = k === NS - 1 ? 1 : C(k) + 0.04;
      KF.push({ t: a, p: c[0], l: c[1] });
      KF.push({ t: b, p: c[0], l: c[1] });
    });
    const camAt = (p: number) => {
      let i = 0;
      while (i < KF.length - 2 && p > KF[i + 1].t) i++;
      const a = KF[i];
      const b = KF[i + 1];
      const k = b.t > a.t ? sm((p - a.t) / (b.t - a.t)) : 1;
      camPos.set(lerp(a.p[0], b.p[0], k), lerp(a.p[1], b.p[1], k), lerp(a.p[2], b.p[2], k));
      look.set(lerp(a.l[0], b.l[0], k), lerp(a.l[1], b.l[1], k), lerp(a.l[2], b.l[2], k));
    };

    const init = () => {
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(34, 1, 0.1, 300);
      renderer!.outputColorSpace = THREE.SRGBColorSpace;
      renderer!.setPixelRatio(Math.min(devicePixelRatio || 1, dprCap));
      scene.add(new THREE.HemisphereLight(0xffffff, 0x9aa8bf, 0.6));
      const dl = new THREE.DirectionalLight(0xeaf2ff, 0.95);
      dl.position.set(-8, 14, 10);
      scene.add(dl);
      const rl = new THREE.DirectionalLight(0xbcd0ff, 0.35);
      rl.position.set(10, 2, -6);
      scene.add(rl);
      shadowTex = shadowTexture();
      ribbon = buildRibbon();
      scene.add(ribbon);
      const pts: number[] = [];
      for (let i = 0; i < 170; i++)
        pts.push((Math.random() - 0.5) * 40, (Math.random() - 0.5) * 10 - 1, (Math.random() - 0.5) * 9);
      const pg = new THREE.BufferGeometry();
      pg.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
      dots = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0x5a7ba6, size: 0.05 }));
      scene.add(dots);
      buildTablet();
      buildSteps();
      buildRing();
      buildFaq();
      updateRibbon(0);
    };

    let W = 0;
    let H = 0;
    const resize = () => {
      W = innerWidth;
      H = innerHeight;
      renderer!.setSize(W, H, false);
      camera.aspect = W / H;
      if (W / H < 1) camera.setViewOffset(W, H, 0, -H * 0.17, W, H);
      else camera.clearViewOffset();
      camera.updateProjectionMatrix();
    };

    /* ---------- pointer / picking ---------- */
    let target = 0;
    let cur = 0;
    let mx = 0;
    let my = 0;
    let smx = 0;
    let smy = 0;
    let visible = true;
    let lastT = 0;
    let T0 = 0;
    let ray: THREE.Raycaster;
    const ndc = new THREE.Vector2();
    let hoverItem: (typeof items)[number] | null = null;
    let ptrOn = false;
    let pickTick = 0;
    let rafId = 0;

    const setNdc = (e: PointerEvent) => {
      ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    };
    const pick = () => {
      const ms: THREE.Object3D[] = [];
      items.forEach((it) => {
        if (it.hv && it.w > 0.6 && it.mesh.visible) ms.push(it.mesh);
      });
      ray.setFromCamera(ndc, camera);
      const h = ptrOn ? ray.intersectObjects(ms, false)[0] : null;
      hoverItem = h ? (h.object.userData.item as (typeof items)[number]) : null;
      canvas.style.cursor = hoverItem && hoverItem.click ? "pointer" : "default";
    };
    const readScroll = () => {
      const r = stage.getBoundingClientRect();
      const len = r.height - innerHeight;
      target = clamp(-r.top / len, 0, 1);
      const isPast = r.bottom < innerHeight * 0.55;
      setPast(isPast);
      visible = r.bottom > -50;
    };

    /* ---------- window weight of scene ---------- */
    // Bobot "jendela" per scene: datar penuh (1) di tengah scene lalu
    // turun mulus ke 0 sebelum mencapai scene tetangga, sehingga konten
    // antar-slide tidak pernah saling menumpuk (ada jarak).
    const Wk = (p: number, k: number, half = 0.07, f = 0.03) => {
      const d = Math.abs(p - C(k));
      const t = clamp((half - d) / f, 0, 1);
      return t * t * (3 - 2 * t);
    };

    const menuMap: Record<number, number> = { 0: 0, 1: 2, 2: 2, 3: 2, 4: 4, 5: 5, 6: 6, 7: 7 };
    const setList = (ul: HTMLElement | null, n: number, cum: boolean) => {
      if (!ul) return;
      Array.from(ul.children).forEach((li, i) => {
        li.classList.toggle("act", cum ? i <= n : i === n);
      });
    };

    let lastIdx = -1;
    let lastStep = -9;
    let lastFeat = -9;
    let lastFaq = -9;
    const sceneOpacity: number[] = sceneElsRef.current.map(() => -1);
    const frame = () => {
      rafId = requestAnimationFrame(frame);
      if (!visible) return;
      const now = performance.now();
      const dt = Math.min((now - lastT) / 1000, 0.05);
      lastT = now;
      T0 += dt;
      cur += (target - cur) * (reduce ? 1 : Math.min(1, dt * 5.5));
      smx += (mx - smx) * Math.min(1, dt * 3);
      smy += (my - smy) * Math.min(1, dt * 3);
      const p = cur;

      /* overlays */
      let idx = 0;
      let best = -1;
      sceneElsRef.current.forEach((el, k) => {
        if (!el) return;
        const a = Wk(p, k, 0.06, 0.025);
        /* Tulis ke DOM hanya saat nilai berubah agar tidak memicu style
           recalc tiap frame ketika halaman diam. */
        if (a !== sceneOpacity[k]) {
          sceneOpacity[k] = a;
          el.style.opacity = String(a);
          el.style.transform = `translateY(${(1 - a) * 10}px)`;
          el.style.visibility = a > 0.001 ? "visible" : "hidden";
        }
        if (a > best) {
          best = a;
          idx = k;
        }
      });
      if (idx !== lastIdx) {
        lastIdx = idx;
        if (counterRef.current)
          counterRef.current.textContent = `00${idx + 1} — 00${NS}`;
        if (dotsRef.current)
          Array.from(dotsRef.current.children).forEach((b, i) =>
            b.classList.toggle("on", i === idx),
          );
        const mi = menuMap[idx];
        if (menuRef.current)
          Array.from(menuRef.current.querySelectorAll("a[data-go]")).forEach((a) =>
            a.classList.toggle("cur", Number(a.getAttribute("data-go")) === mi),
          );
        if (hintRef.current)
          hintRef.current.textContent = idx === NS - 1 ? "Selesai" : "Jelajahi lebih lanjut";
      }

      /* ribbon: hanya pada scene hero. Scene CTA ("Siap memulai pesanan
         Anda?") sengaja tidak memakai animasi 3D di belakangnya lagi. */
      const wr0 = Wk(p, 0, 0.095, 0.05);
      const rv = wr0 > 0.003;
      ribbon.visible = dots.visible = rv;
      if (rv) {
        ribbon.position.y = dots.position.y = -2.1;
        const sc = (W / H < 1 ? 0.42 : 0.82) * (0.88 + 0.12 * wr0);
        ribbon.scale.setScalar(sc);
        dots.scale.setScalar(sc);
        updateRibbon(reduce ? 8 : T0);
      }

      /* tablet */
      const w1 = Wk(p, 1, 0.07, 0.03);
      const w2 = Wk(p, 2, 0.07, 0.03);
      const wt =
        1 -
        (1 - Wk(p, 1, 0.095, 0.05)) *
          (1 - Wk(p, 2, 0.095, 0.05)) *
          (1 - Wk(p, 3, 0.095, 0.05));
      G.t.visible = wt > 0.003;
      G.t.scale.setScalar(0.9 + 0.1 * wt);
      [
        [items.filter((_, i) => i < CATS.length), w1, -0.14],
        [items.filter((_, i) => i >= CATS.length && i < CATS.length + SVCS.length), w2, 0.1],
      ].forEach((grp) => {
        const cards = grp[0] as typeof items;
        const w = grp[1] as number;
        const rot = grp[2] as number;
        cards.forEach((c, i) => {
          const h = c.hov;
          c.w = w;
          c.mesh.visible = c.sh ? c.sh.visible = w > 0.01 : w > 0.01;
          c.mesh.position.set(
            c.x!,
            0.55 + w * 1.25 + Math.sin(T0 * 1.1 + i * 1.7) * 0.07 * w + h * 0.35,
            c.z!,
          );
          c.mesh.rotation.set(-Math.PI / 2, 0, rot + (i % 2 ? 0.09 : -0.09) + Math.sin(T0 * 0.6 + i) * 0.02);
          c.mesh.scale.setScalar((0.82 + 0.18 * w) * (1 + h * 0.04));
          (c.mesh.material as THREE.MeshStandardMaterial).opacity = w;
          if (c.sh) {
            c.sh.position.set(c.x! - 0.5 * w, 0.38, c.z! + 0.55 * w);
            c.sh.rotation.z = c.mesh.rotation.z;
            (c.sh.material as THREE.MeshBasicMaterial).opacity = 0.42 * w;
          }
        });
      });
      (veil.material as THREE.MeshBasicMaterial).opacity = 0.78 * Math.max(w1, w2);

      /* steps */
      const ws = Wk(p, 4, 0.095, 0.05);
      const wsc = Wk(p, 4, 0.07, 0.03);
      const q = clamp((p - (C(4) - 0.04)) / 0.08, 0, 1);
      G.st.visible = ws > 0.003;
      G.st.scale.setScalar(0.9 + 0.1 * ws);
      let lastS = -1;
      const stepStart = CATS.length + SVCS.length;
      for (let i = 0; i < STEPS.length; i++) {
        const c = items[stepStart + i];
        const r = sm(q * 5.2 - i - 0.15);
        const h = c.hov;
        if (r > 0.5) lastS = i;
        c.w = wsc;
        c.mesh.visible = c.sh ? c.sh.visible = wsc > 0.01 : wsc > 0.01;
        c.mesh.position.set(
          c.x!,
          (c.top || 0) + 0.25 + r * 1.1 + Math.sin(T0 * 1.1 + i * 1.7) * 0.06 * r + h * 0.3,
          c.z!,
        );
        c.mesh.rotation.set(-Math.PI / 2, 0, (i % 2 ? 0.07 : -0.1) + Math.sin(T0 * 0.6 + i) * 0.02);
        c.mesh.scale.setScalar(0.84 + 0.16 * r);
        (c.mesh.material as THREE.MeshStandardMaterial).opacity = wsc * (0.4 + 0.6 * r);
        if (c.sh) {
          c.sh.position.set(c.x! - 0.4, (c.top || 0) + 0.02, c.z! + 0.45);
          c.sh.rotation.z = c.mesh.rotation.z;
          (c.sh.material as THREE.MeshBasicMaterial).opacity = 0.4 * wsc * r;
        }
      }
      if (lastS !== lastStep) {
        lastStep = lastS;
        setList(stepListRef.current, lastS, true);
      }

      /* ring */
      const wg = Wk(p, 5, 0.095, 0.05);
      const wgc = Wk(p, 5, 0.07, 0.03);
      const rp = clamp((p - (C(5) - 0.045)) / 0.09, 0, 1) * 3;
      const rk = Math.min(2, Math.floor(rp));
      const rf = rp - rk;
      const ang = (rk + sm((rf - 0.3) / 0.55)) * (Math.PI / 3);
      G.rg.visible = wg > 0.003;
      G.rg.scale.setScalar(0.9 + 0.1 * wg);
      ringRot.rotation.y = -ang + Math.sin(T0 * 0.5) * 0.025;
      const ringStart = stepStart + STEPS.length;
      for (let i = 0; i < FEATS.length; i++) {
        const c = items[ringStart + i];
        (c.mesh.material as THREE.MeshStandardMaterial).opacity = wgc;
        c.w = wgc;
        c.mesh.visible = wgc > 0.01;
      }
      const fa = Math.round(ang / (Math.PI / 3));
      if (fa !== lastFeat) {
        lastFeat = fa;
        setList(featListRef.current, fa, false);
      }

      /* faq */
      const wf = Wk(p, 6, 0.095, 0.05);
      const wfc = Wk(p, 6, 0.07, 0.03);
      const fq = clamp((p - (C(6) - 0.045)) / 0.09, 0, 0.999);
      if (faqManual >= 0 && Math.abs(cur - faqManualP) > 0.012) faqManual = -1;
      const act = faqManual >= 0 ? faqManual : Math.floor(fq * FAQ.length);
      G.fq.visible = wf > 0.003;
      G.fq.scale.setScalar(0.9 + 0.1 * wf);
      const faqStart = ringStart + FEATS.length;
      for (let i = 0; i < FAQ.length; i++) {
        const c = items[faqStart + i];
        const on = i === act;
        const h = c.hov;
        c.w = wfc;
        c.on = (c.on || 0) + ((on ? 1 : 0) - (c.on || 0)) * Math.min(1, dt * 8);
        c.mesh.visible = c.sh ? c.sh.visible = wfc > 0.01 : wfc > 0.01;
        c.mesh.position.set(
          c.x! + c.on * 1.0,
          0.5 + c.on * 0.75 + wfc * 0.25 + h * 0.18,
          c.z!,
        );
        c.mesh.rotation.set(-Math.PI / 2, 0, 0);
        c.mesh.scale.setScalar((0.9 + 0.1 * wfc) * (1 + c.on * 0.04));
        (c.mesh.material as THREE.MeshStandardMaterial).opacity = wfc * (0.7 + 0.3 * c.on);
        (c.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = c.on * 0.12;
        if (c.sh) {
          c.sh.position.set(c.x! + c.on * 1.0 - 0.25, 0.38, c.z! + 0.25);
          (c.sh.material as THREE.MeshBasicMaterial).opacity = 0.3 * wfc * (0.5 + 0.5 * c.on);
        }
      }
      if (act !== lastFaq) {
        lastFaq = act;
        setList(faqListRef.current, act, false);
        setActiveFaq(act);
      }

      /* hover */
      items.forEach((it) => {
        it.hov += ((it === hoverItem ? 1 : 0) - it.hov) * Math.min(1, dt * 9);
      });
      /* Raycast di-throttle (tiap 2 frame) agar tidak membebani main thread. */
      if (ptrOn && (pickTick++ & 1) === 0) pick();

      /* camera */
      camAt(p);
      if (W / H < 1) look.y -= 2.6 * wr0;
      const asp = W / H;
      const push = asp < 1 ? 1 + (1 - asp) * 0.95 : 1;
      camOff.copy(camPos).sub(look).multiplyScalar(push);
      camera.position.copy(look).add(camOff);
      const amp = wr0 > 0.5 ? 1 : 0.6;
      camera.position.x += smx * 1.0 * amp;
      camera.position.y -= smy * 0.55 * amp;
      camera.lookAt(look);
      renderer!.render(scene, camera);
    };

    /* Hentikan render loop saat tab tidak terlihat; jalankan lagi saat aktif. */
    const onVisibility = () => {
      if (document.hidden) {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!rafId) {
        lastT = performance.now();
        frame();
      }
    };

    /* Bersihkan resource GPU/WebGL ketika komponen dilepas. */
    const disposeScene = () => {
      if (scene) {
        scene.traverse((obj) => {
          const o = obj as THREE.Object3D & {
            geometry?: THREE.BufferGeometry;
            material?: THREE.Material | THREE.Material[];
          };
          o.geometry?.dispose();
          const mat = o.material;
          const mats = Array.isArray(mat) ? mat : mat ? [mat] : [];
          mats.forEach((m) => {
            (m as THREE.Material & { map?: THREE.Texture | null }).map?.dispose();
            m.dispose();
          });
        });
      }
      renderer?.dispose();
    };

    const onResize = () => {
      resize();
      readScroll();
    };
    const onScroll = () => readScroll();
    const onPointerMove = (e: PointerEvent) => {
      mx = e.clientX / innerWidth - 0.5;
      my = e.clientY / innerHeight - 0.5;
      setNdc(e);
      ptrOn = e.target === canvas;
    };
    const onPointerDown = (e: PointerEvent) => {
      setNdc(e);
      ptrOn = true;
      pick();
    };
    const onPointerLeave = () => {
      ptrOn = false;
      hoverItem = null;
    };
    const onClick = () => {
      if (hoverItem && hoverItem.click) hoverItem.click();
    };

    const start = () => {
      init();
      ray = new THREE.Raycaster();
      lastT = performance.now();
      resize();
      readScroll();
      cur = target;
      window.addEventListener("resize", onResize);
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      document.addEventListener("visibilitychange", onVisibility);
      canvas.addEventListener("pointerdown", onPointerDown);
      canvas.addEventListener("pointerleave", onPointerLeave);
      canvas.addEventListener("click", onClick);
      frame();
    };

    const go = () => {
      if (!disposed) start();
    };
    if (document.fonts && (document.fonts as FontFaceSet).load) {
      Promise.all(
        ["500 20px Inter", "600 20px Inter", "700 20px Inter"].map((f) =>
          (document.fonts as FontFaceSet).load(f),
        ),
      ).then(go, go);
      setTimeout(() => {
        if (!disposed && !scene) go();
      }, 2500);
    } else go();

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("click", onClick);
      disposeScene();
    };
  }, []);

  /* scroll ke scene tertentu */
  const goScene = (k: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const r = stage.getBoundingClientRect();
    const top = r.top + window.scrollY;
    const len = stage.offsetHeight - innerHeight;
    window.scrollTo({
      top: top + len * C(k) + 1,
      behavior: "smooth",
    });
  };

  const handleDataGo = (e: React.MouseEvent, k: number) => {
    e.preventDefault();
    goScene(k);
  };

  const totalServices = getActiveServices().length;
  const categories = serviceCategories.filter((c) => c.isActive);

  return (
    <div className={`home-exp ${past ? "past" : ""}`}>
      <div id="bg" className="bg">
        <canvas ref={canvasRef} id="gl" aria-hidden="true" />
        <div className="shafts" />
      </div>

      <div className="counter" ref={counterRef}>
        001 — 00{NS}
      </div>
      <nav className="progress" ref={dotsRef} aria-label="Navigasi scene">
        {Array.from({ length: NS }).map((_, i) => (
          <button
            key={i}
            aria-label={`Scene ${i + 1}`}
            onClick={() => goScene(i)}
          />
        ))}
      </nav>
      <a
        className="scroll-hint"
        href="#"
        onClick={(e) => {
          e.preventDefault();
          goScene(Math.min(NS - 1, 7));
        }}
      >
        <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth={1.4}>
          <path d="M6 1v10M2 7l4 4 4-4" />
        </svg>
        <span ref={hintRef}>Jelajahi lebih lanjut</span>
      </a>

      <div id="stage" ref={stageRef}>
        <div className="pin">
          {/* 001 hero */}
          <section className="scene" id="s0" ref={(el) => { sceneElsRef.current[0] = el; }}>
            <div className="l">
              <span className="tag">
                <i />
                Platform layanan akademik terintegrasi
              </span>
              <h1>Cek Turnitin No Repository &amp; AI Detector, Parafrase &amp; Penyuntingan, Konsultasi Skripsi–Tesis, hingga Pendampingan Publikasi Jurnal</h1>
            </div>
            <div className="r">
              <p className="lead">
                Pilih layanan, unggah dokumen, bayar melalui QRIS otomatis atau transfer bank, lalu
                pantau progres pesanan Anda secara transparan hingga hasil dikirimkan.
              </p>
              <div className="row">
                <a className="pill" href="#" onClick={(e) => handleDataGo(e, 2)}>
                  Jelajahi Layanan
                </a>
                <a className="pill ghost" href="#" onClick={(e) => handleDataGo(e, 4)}>
                  Cara Pemesanan
                </a>
              </div>
            </div>
            <div className="stats">
              <div className="stat">
                Layanan aktif<b>{totalServices}</b>
              </div>
              <div className="stat">
                Kategori<b>{categories.length}</b>
              </div>
              <div className="stat">
                Pembayaran<b>QRIS</b>
              </div>
            </div>
          </section>

          {/* 002 kategori */}
          <section className="scene" id="s1" ref={(el) => { sceneElsRef.current[1] = el; }}>
            <div className="side">
              <span className="tag">
                <i />
                Kategori
              </span>
              <h2>Kategori layanan</h2>
              <p className="lead">
                Pilih kategori yang paling sesuai dengan kebutuhan dokumen akademik Anda.
              </p>
              <ul className="cats">
                {categories.map((c) => (
                  <li key={c.id}>
                    {c.name} <span>{countServicesByCategory(c.id)} layanan</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* 003 layanan unggulan */}
          <section className="scene" id="s2" ref={(el) => { sceneElsRef.current[2] = el; }}>
            <div className="side">
              <span className="tag">
                <i />
                Layanan unggulan
              </span>
              <h2>Layanan yang paling banyak dipilih</h2>
              <p className="lead">
                Harga dan paket ditampilkan dari katalog sehingga selalu mengikuti data terbaru.
              </p>
              <div className="row">
                <a className="pill" href="#" onClick={(e) => handleDataGo(e, 7)}>
                  Lihat semua layanan
                </a>
              </div>
            </div>
          </section>

          {/* 004 status */}
          <section className="scene" id="s3" ref={(el) => { sceneElsRef.current[3] = el; }}>
            <div className="side">
              <span className="tag">
                <i />
                Status pesanan
              </span>
              <h2>Progres yang dapat dipantau</h2>
              <p className="lead">
                Setiap perubahan status pesanan tersimpan pada timeline yang dapat Anda lihat.
              </p>
              <div className="feat">
                <div>Proses terdigitalisasi</div>
                <div>Pembayaran transparan</div>
              </div>
            </div>
          </section>

          {/* 005 cara pemesanan */}
          <section className="scene" id="s4" ref={(el) => { sceneElsRef.current[4] = el; }}>
            <div className="side">
              <span className="tag">
                <i />
                Cara pemesanan
              </span>
              <h2>Empat langkah utama</h2>
              <p className="lead">
                Alur pemesanan dirancang sederhana, dengan perhitungan harga final di sisi server.
              </p>
              <ul className="cats live" ref={stepListRef}>
                {STEPS.map((s, i) => (
                  <li key={s[0]}>
                    <b style={{ fontWeight: 700 }}>
                      0{i + 1}&nbsp;&nbsp;{s[0]}
                    </b>
                  </li>
                ))}
              </ul>
              <div className="row">
                <a className="pill ghost" href="#" onClick={(e) => handleDataGo(e, 6)}>
                  Lihat panduan lengkap
                </a>
              </div>
            </div>
          </section>

          {/* 006 keunggulan */}
          <section className="scene" id="s5" ref={(el) => { sceneElsRef.current[5] = el; }}>
            <div className="side">
              <span className="tag">
                <i />
                Keunggulan
              </span>
              <h2>Dirancang untuk operasional yang jelas</h2>
              <p className="lead">
                Setiap tahapan tercatat sehingga Anda dapat memantau pekerjaan dan pembayaran
                dengan tenang.
              </p>
              <ul className="cats live" ref={featListRef}>
                {FEATS.map((f) => (
                  <li key={f[0]}>{f[0]}</li>
                ))}
              </ul>
            </div>
          </section>

          {/* 007 faq */}
          <section className="scene" id="s6" ref={(el) => { sceneElsRef.current[6] = el; }}>
            <div className="side">
              <span className="tag">
                <i />
                FAQ
              </span>
              <h2>Pertanyaan umum</h2>
              <p className="lead">
                Belum menemukan jawaban? Hubungi tim kami melalui halaman kontak.
              </p>
              <ul className="faqs" ref={faqListRef}>
                {FAQ.map((f, i) => (
                  <li key={f[0]} className={activeFaq === i ? "act" : ""}>
                    <button onClick={() => setActiveFaq(i)}>{f[0]}</button>
                    <div className="ans">{f[1]}</div>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* 008 cta */}
          <section className="scene" id="s7" ref={(el) => { sceneElsRef.current[7] = el; }}>
            <div className="final">
              <span className="tag">
                <i />
                Contoh nomor pesanan ORD-20261211-0001
              </span>
              <h2>Siap memulai pesanan Anda?</h2>
              <p className="lead">
                Pesan tanpa perlu membuat akun, pilih layanan, dan unggah dokumen Anda. Status dan
                hasil pesanan dikirim melalui tautan aman ke email dan WhatsApp Anda.
              </p>
              <div className="row">
                <Link href="/pesan" className="pill">
                  Mulai pesan sekarang
                </Link>
                <Link href="/login" className="pill ghost">
                  Sudah punya akun
                </Link>
              </div>
              <div className="row chips">
                <span className="stat">Dokumen tersimpan privat</span>
                <span className="stat">Status pesanan transparan</span>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* menu navigasi yang dipantau class .cur-nya */}
      <ul id="menu" ref={menuRef} style={{ display: "none" }}>
        <li>
          <a href="#" data-go={0}>
            Beranda
          </a>
        </li>
        <li>
          <a href="#" data-go={2}>
            Layanan
          </a>
        </li>
        <li>
          <a href="#" data-go={4}>
            Cara Pemesanan
          </a>
        </li>
        <li>
          <a href="#" data-go={5}>
            Tentang
          </a>
        </li>
        <li>
          <a href="#" data-go={6}>
            FAQ
          </a>
        </li>
      </ul>

      <style jsx global>{`
        .home-exp .menu-link.cur {
          opacity: 1 !important;
          border-bottom: 1px solid var(--ink);
          padding-bottom: 3px;
        }
      `}</style>
    </div>
  );
}
