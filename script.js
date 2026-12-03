/* =========================================================
   Invitation de mariage — logique
   Charge clients/<m>/data.json, construit le DOM, gère l'ouverture
   et les animations au scroll
   ========================================================= */

const $ = (s) => document.querySelector(s);
const el = (t, c, x) => {
  const e = document.createElement(t);
  if (c) e.className = c;
  if (x != null) e.textContent = x;
  return e;
};
const carte = (id, ...k) => {
  const e = el("section", "verre");
  if (id) e.id = id;
  k.forEach((n) => e.append(n));
  return e;
};

/* Lit l'invité dans le lien :
   - nouveau format : ?d=<base64 de "nom|table">
   - ancien format  : ?nom=...&table=... (toujours accepté) */
function lireInvite() {
  const q = new URLSearchParams(location.search);
  const d = q.get("d");
  if (d) {
    try {
      let b = d.replace(/-/g, "+").replace(/_/g, "/");
      while (b.length % 4) b += "=";
      const o = Uint8Array.from(atob(b), (c) => c.charCodeAt(0));
      const [nom, table] = new TextDecoder().decode(o).split("|");
      return { nom, table };
    } catch (e) {
      /* lien illisible : on retombe sur l'ancien format */
    }
  }
  return { nom: q.get("nom"), table: q.get("table") };
}

/* Lien court : ?i=k7f2 -> cherche le code dans clients/<m>/invites.csv
   (lignes « code;nom;table »). Sinon, retombe sur lireInvite(). */
async function chargerInvite() {
  const code = (new URLSearchParams(location.search).get("i") || "").trim().toLowerCase();
  if (code) {
    try {
      const r = await fetch(base + "invites.csv");
      if (r.ok) {
        const t = (await r.text()).replace(/^\uFEFF/, "");
        for (const ligne of t.split(/\r?\n/)) {
          const [c, nom, table] = ligne.split(";").map((s) => s.trim());
          if (c && c.toLowerCase() === code) return { nom, table };
        }
      }
    } catch (e) {
      /* fichier absent : on retombe sur les autres formats */
    }
  }
  return lireInvite();
}

const grad = [
  "radial-gradient(120% 90% at 20% 10%,#7b4a5a,#26141c 62%)",
  "radial-gradient(120% 90% at 80% 20%,#3a5a4c,#111c17 62%)",
  "radial-gradient(120% 90% at 50% 90%,#7a6440,#1c1710 62%)",
];

function init(C) {
  document.title = C.n1 + " & " + C.n2;

  /* Enveloppe : textes, sceau, texture */
  $("#acc").textContent = C.accroche;
  $("#dt").textContent = C.date;
  if (C.papier) {
    document.documentElement.style.setProperty("--tex", 'url("' + C.papier + '")');
  }
  document.querySelectorAll(".sceau i").forEach((i) => {
    if (C.sceau) {
      i.style.cssText =
        'background:url("' + C.sceau + '") center/contain no-repeat;box-shadow:none';
    } else {
      i.textContent = C.initiales;
    }
  });

  /* Contenu de la feuille */
  const F = $("#feuille");
  const { nom: inv, table: tab } = C.invite || lireInvite();

  const nm = el("div", "noms");
  nm.append(C.n1 + " ", el("span", null, "&"), " " + C.n2);

  const chev = el("div", "chev");
  chev.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>';

  const cv = carte(
    null,
    el("div", "mini", C.intro),
    nm,
    el("div", "date", C.date + " " + C.heure),
    chev
  );
  cv.classList.add("couv");
  F.append(cv);

  if (inv) {
    const c = carte(null, el("div", "mini", "Invitation réservée à"), el("div", "noms", inv));
    if (tab) c.append(el("p", null, "Vous êtes installé à la table " + tab));
    F.append(c);
  }

  const heart =
    '<svg class="coeur" viewBox="0 0 24 24"><path d="M12 21s-8-5.2-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 5.8-8 11-8 11z"/></svg>';
  const titre = (l, t) => {
    const d = el("div");
    d.append(el("div", "mini", l), el("div", "titre", t));
    d.insertAdjacentHTML("beforeend", heart);
    return d;
  };

  const tl = el("ul", "tl");
  C.histoire.forEach(([a, t, x]) => {
    const li = el("li");
    li.append(el("b", null, a), el("h3", null, t), el("p", null, x));
    tl.append(li);
  });
  F.append(carte("histoire", titre("Notre parcours", "Notre histoire"), tl));
  F.append(carte(null, el("p", null, C.message)));

  const ul = el("ul", "prog");
  C.programme.forEach(([h, t]) => {
    const li = el("li");
    li.append(el("b", null, h), el("span", null, t));
    ul.append(li);
  });
  F.append(carte("prog", titre("Le programme", "Déroulement"), ul));

  const it = el("a", "bouton", "Itinéraire");
  it.href =
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(C.lieu + " " + C.adresse);
  it.target = "_blank";
  it.rel = "noopener";
  F.append(
    carte("lieu", el("div", "mini", "Le lieu"), el("div", "lieu", C.lieu), el("p", null, C.adresse), it)
  );

  const pa = el("div", "pastilles");
  C.couleurs.forEach((c) => {
    const s = el("span");
    s.style.background = c;
    pa.append(s);
  });
  F.append(carte("tenue", el("div", "mini", "Tenue souhaitée"), el("p", null, C.dresscode), pa));
  F.append(carte("cadeau", el("div", "mini", "Un petit mot"), el("p", null, C.cadeau)));

  const gr = el("div", "grille");
  const nb = C.galerie.length || 6;
  for (let i = 0; i < nb; i++) {
    const t = el("div", "tuile");
    const u = C.galerie[i];
    t.style.background = (u ? 'url("' + u + '") center/cover,' : "") + grad[i % 3];
    gr.append(t);
  }
  F.append(carte("galerie", el("div", "mini", "Nos photos"), gr));
  F.append(carte(null, el("div", "fin", "À très bientôt")));

  /* Apparition échelonnée du contenu */
  F.querySelectorAll(".verre").forEach((c) => {
    [...c.children].forEach((x, i) => x.style.setProperty("--i", i));
    c.querySelectorAll(".prog li").forEach((x, i) => x.style.setProperty("--i", i + 1));
  });

  /* Barre flottante */
  const IC = {
    prog: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    lieu: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z"/><circle cx="12" cy="10" r="2.3"/>',
    tenue: '<path d="M8 3 3 6.5l2.5 3L8 8.3V21h8V8.3l2.5 1.2 2.5-3L16 3a4 4 0 0 1-8 0z"/>',
    cadeau:
      '<rect x="3.5" y="8" width="17" height="4"/><path d="M5 12v8.5h14V12M12 8v12.5M12 8c-1-3.5-5-3.5-5-1.2C7 8.2 9 8 12 8zm0 0c1-3.5 5-3.5 5-1.2C17 8.2 15 8 12 8z"/>',
    galerie:
      '<rect x="3" y="4.5" width="18" height="15" rx="2"/><circle cx="9" cy="10" r="1.7"/><path d="M4 18l5-5 4 4 3-3 4 4"/>',
  };
  const NOM = {
    prog: "Programme",
    lieu: "Lieu",
    tenue: "Tenue",
    cadeau: "Cadeau",
    galerie: "Photos",
  };
  Object.keys(IC).forEach((k) => {
    const b = el("button");
    b.type = "button";
    b.title = NOM[k];
    b.setAttribute("aria-label", NOM[k]);
    b.innerHTML = '<svg viewBox="0 0 24 24">' + IC[k] + "</svg>";
    b.onclick = () =>
      document.getElementById(k).scrollIntoView({ behavior: "smooth", block: "start" });
    $("#dock").append(b);
  });

  /* Fonds qui se succèdent */
  const n = C.fonds.length || grad.length;
  const slides = [];
  for (let i = 0; i < n; i++) {
    const s = el("div", "slide");
    const u = C.fonds[i];
    s.style.background = (u ? 'url("' + u + '") center 30%/cover,' : "") + grad[i % 3];
    s.style.animationDelay = "-" + i * 6 + "s";
    $("#bg").append(s);
    slides.push(s);
  }
  let k = 0;
  slides[0].classList.add("on");
  if (n > 1) {
    setInterval(() => {
      slides[k].classList.remove("on");
      k = (k + 1) % n;
      slides[k].classList.add("on");
    }, 10000);
  }

  /* Fleurs et pétales (allégés sur téléphones modestes) */
  const low = (navigator.hardwareConcurrency || 4) <= 4;
  const Z = $("#fleurs");
  const FL =
    '<svg viewBox="-50 -50 100 100"><g fill="#efc3c0" fill-opacity=".85">' +
    [0, 72, 144, 216, 288]
      .map((a) => '<ellipse rx="13" ry="26" cy="-22" transform="rotate(' + a + ')"/>')
      .join("") +
    '</g><circle r="9" fill="#e8cf9b"/></svg>';

  [
    [-6, 8, 70],
    [86, 22, 54],
    [2, 62, 60],
    [82, 74, 80],
    [42, 92, 48],
    [68, 3, 40],
  ]
    .slice(0, low ? 4 : 6)
    .forEach(([l, t, w], i) => {
      const f = el("div", "fleur");
      f.style.cssText =
        "left:" +
        l +
        "%;top:" +
        t +
        "%;width:" +
        w +
        "px;animation-duration:" +
        (9 + i * 1.7) +
        "s;animation-delay:-" +
        i * 2 +
        "s";
      f.innerHTML = FL;
      Z.append(f);
    });

  for (let i = 0; i < (low ? 8 : 16); i++) {
    const p = el("i", "petale");
    p.style.cssText =
      "left:" +
      Math.random() * 100 +
      "%;animation-duration:" +
      (18 + Math.random() * 16) +
      "s;animation-delay:-" +
      Math.random() * 20 +
      "s;scale:" +
      (0.6 + Math.random() * 0.9);
    Z.append(p);
  }

  /* Parallaxe léger du fond au défilement */
  const BG = $("#bg");
  let raf = 0;
  F.addEventListener(
    "scroll",
    () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        BG.style.transform =
          "translate3d(0," + -Math.min(F.scrollTop * 0.03, 40) + "px,0)";
      });
    },
    { passive: true }
  );

  /* Ouverture : le sceau monte avec le rabat, fondu vers la feuille */
  $("#env").addEventListener(
    "click",
    () => {
      document.body.classList.add("ouvert");
      setTimeout(() => {
        document.body.classList.add("lu");
        setTimeout(() => {
          const io = new IntersectionObserver(
            (es) =>
              es.forEach((e) => {
                if (e.isIntersecting) {
                  e.target.classList.add("vu");
                  io.unobserve(e.target);
                }
              }),
            { root: F, threshold: 0.15 }
          );
          F.querySelectorAll(".verre").forEach((c) => io.observe(c));

          const io2 = new IntersectionObserver(
            (es) =>
              es.forEach((e) => {
                if (e.isIntersecting) {
                  e.target.classList.add("vu2");
                  io2.unobserve(e.target);
                }
              }),
            { root: F, threshold: 0.35 }
          );
          F.querySelectorAll(".tl li").forEach((c) => io2.observe(c));
        }, 700);
      }, 2000);
    },
    { once: true }
  );
}

/* Quel client ? Le lien contient ?m=nom-du-dossier (ex. ?m=amani-joelle) */
const client = (new URLSearchParams(location.search).get("m") || "")
  .toLowerCase()
  .replace(/[^a-z0-9_-]/g, "");
const base = "clients/" + client + "/";
/* Les chemins du data.json (ex. "images/mariage1.jpg") sont relatifs au dossier du client */
const chemin = (u) => (!u || /^(https?:|data:|\/)/.test(u) ? u : base + u);

function erreur(html) {
  document.body.innerHTML =
    '<p style="padding:2rem;color:#f8f2ea;font-family:serif;line-height:1.6">' + html + "</p>";
}

if (!client) {
  erreur("Lien incomplet : ajoutez <code>?m=nom-du-dossier</code> à l’adresse (exemple : <code>?m=amani-joelle</code>).");
} else {
  fetch(base + "data.json")
    .then((r) => {
      if (!r.ok) throw new Error("data.json introuvable");
      return r.json();
    })
    .then((C) => {
      C.papier = chemin(C.papier);
      C.sceau = chemin(C.sceau);
      C.fonds = (C.fonds || []).map(chemin);
      C.galerie = (C.galerie || []).map(chemin);
      return chargerInvite().then((inv) => {
        C.invite = inv;
        init(C);
      });
    })
    .catch((err) => {
      console.error(err);
      erreur("Invitation introuvable. Vérifiez le lien, le dossier <code>" + base + "</code> et que vous utilisez un serveur HTTP (pas file://).");
    });
}
