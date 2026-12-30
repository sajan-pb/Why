"use client";

import { useEffect, useRef } from "react";

function ascii(ctx, w, h, t, theme) {
  const chars = " .:+xX08#@";
  ctx.font = theme.size + " " + theme.mono;
  const step = parseFloat(theme.size);
  for (let x = 0; x < w; x += step * .7) {
    const phase = x / w * 7 + t * .42;
    const horizon = .5 + .22 * Math.sin(phase) + .08 * Math.cos(phase * 2 - t);
    for (let y = step; y <= h; y += step) {
      const depth = Math.abs(y / h - horizon);
      const density = Math.max(0, 1 - depth * 2.4);
      if (density < .1) continue;
      ctx.fillStyle = depth < .08 ? theme.attack : depth < .2 ? theme.ink :
        depth < .3 ? theme.muted : theme.rule;
      ctx.globalAlpha = .12 + density * .14;
      ctx.fillText(chars[Math.floor(density * (chars.length - 1))], x, y);
    }
  }
}

function rays(ctx, w, h, t, theme) {
  ctx.strokeStyle = theme.ink;
  ctx.fillStyle = theme.attack;
  for (let i = 0; i < 72; i++) {
    const slope = (i / 71 - .5) * 2.4 + .04 * Math.sin(t * .3 + i);
    ctx.globalAlpha = .09;
    ctx.beginPath();
    ctx.moveTo(w, h / 2);
    ctx.lineTo(0, h * (.5 + slope));
    ctx.stroke();
    for (let j = 0; j < 12; j++) {
      const d = (i * .618 + j * .37 + t * (.045 + i % 5 * .01)) % 1;
      ctx.globalAlpha = .68 * Math.sin(Math.PI * d);
      ctx.fillRect(w * (1 - d), h * (.5 + slope * d), 2, 2);
    }
  }
}

export default function Backdrop({ effect }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const style = getComputedStyle(canvas);
    const token = name => style.getPropertyValue("--" + name).trim();
    const theme = { ink: token("ink"), muted: token("muted"), rule: token("rule"),
      attack: token("attack"), mono: token("mono"), size: token("tiny") };
    const paint = effect === "rays" ? rays : ascii;
    let visible = false, frame, last, elapsed = 0;
    function draw(now) {
      if (!last || now - last >= 50) {
        if (last) elapsed += now - last;
        last = now;
        const { clientWidth: w, clientHeight: h } = canvas;
        ctx.clearRect(0, 0, w, h);
        paint(ctx, w, h, elapsed / 1000, theme);
      }
      frame = requestAnimationFrame(draw);
    }
    function sync() {
      cancelAnimationFrame(frame);
      last = 0;
      if (!visible || document.hidden || !canvas.clientWidth) return;
      const scale = Math.min(devicePixelRatio, 2);
      canvas.width = canvas.clientWidth * scale;
      canvas.height = canvas.clientHeight * scale;
      ctx.scale(scale, scale);
      frame = requestAnimationFrame(draw);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const resize = new ResizeObserver(sync);
    observer.observe(canvas);
    resize.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      resize.disconnect();
      document.removeEventListener("visibilitychange", sync);
      cancelAnimationFrame(frame);
    };
  }, [effect]);
  return <canvas aria-hidden="true" className="backdrop" data-effect={effect} ref={ref} />;
}
