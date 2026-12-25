(() => {
  const A = window.AGENCY;
  const $ = (s) => document.querySelector(s);
  const all = (s) => document.querySelectorAll(s);
  const el = (tag, text, props = {}) => Object.assign(document.createElement(tag), { textContent: text }, props);
  const form = $("#form");
  const f = form.elements;

  // إخفاء أي صورة غير موجودة (البديل: الشعار والخلفية المرسومة)
  all("img").forEach((img) => {
    img.onerror = () => { img.hidden = true; };
    if (img.complete && !img.naturalWidth) img.onerror();
  });

  all("[data-tel]").forEach((a) => { a.href = "tel:" + A.phones[a.dataset.tel].local; });
  all("[data-wa]").forEach((a) => { a.href = "https://wa.me/" + A.phones[a.dataset.wa].intl; });
  all("[data-followers]").forEach((n) => { n.textContent = A.followers; });
  $("[data-rep]").textContent = "ممثل الوكالة: " + A.rep;
  $("[data-payment]").textContent = A.payment;
  $("#year").textContent = new Date().getFullYear();

  A.airlines.forEach((name) => {
    $("[data-airlines]").append(el("span", name));
    f.airline.append(el("option", name));
  });
  A.offices.forEach((o) => {
    f.office.append(el("option", o.name));
    const card = el("article", "");
    card.append(el("h3", o.name), el("p", o.area + "، " + o.address));
    A.phones.forEach((p) => {
      const row = el("div", "", { className: "actions" });
      row.append(
        el("a", "اتصال " + p.local, { className: "btn", href: "tel:" + p.local }),
        el("a", "واتساب", { className: "btn wa", href: "https://wa.me/" + p.intl })
      );
      card.append(row);
    });
    if (/^https:\/\//.test(o.map)) card.append(el("a", "الموقع على خرائط Google", { href: o.map, rel: "noopener", target: "_blank" }));
    $("#offices").append(card);
  });
  A.phones.forEach((p, i) => f.line.append(el("option", p.local + " - " + p.label, { value: i })));

  const toggleAirline = () => { $("#airlineBox").hidden = f.service.value !== "طيران"; };
  f.service.addEventListener("change", toggleAirline);
  all("[data-pick]").forEach((b) => b.addEventListener("click", () => {
    f.service.value = b.dataset.pick;
    toggleAirline();
    $("#booking").scrollIntoView();
  }));

  const now = new Date();
  f.date.min = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const latin = (s) => s.replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = (k) => f[k].value.trim();
    const phone = latin(v("phone")).replace(/[\s-]/g, "");
    const adults = Number(v("adults")), children = Number(v("children"));
    const checks = [
      ["from", !v("from"), "اكتب مدينة المغادرة"],
      ["to", !v("to"), "اكتب الوجهة"],
      ["date", !v("date") || v("date") < f.date.min, "اختر تاريخاً من اليوم فصاعداً"],
      ["adults", !Number.isInteger(adults) || adults < 1 || adults > 50, "عدد البالغين من 1 إلى 50"],
      ["children", v("children") === "" || !Number.isInteger(children) || children < 0 || children > 50, "عدد الأطفال من 0 إلى 50"],
      ["name", v("name").length < 3, "اكتب اسمك الكامل"],
      ["phone", !/^(\+|00)?\d{9,15}$/.test(phone), "اكتب رقم هاتف صحيحاً"]
    ];
    checks.forEach(([k]) => f[k].removeAttribute("aria-invalid"));
    const bad = checks.find((c) => c[1]);
    $("#error").textContent = bad ? bad[2] : "";
    if (bad) { f[bad[0]].setAttribute("aria-invalid", "true"); f[bad[0]].focus(); return; }

    const lines = [
      "السلام عليكم، طلب حجز من موقع " + A.name,
      "الخدمة: " + v("service"),
      v("service") === "طيران" ? "الطيران المفضل: " + v("airline") : "",
      "من: " + v("from"), "إلى: " + v("to"), "التاريخ: " + v("date"),
      "البالغون: " + adults, "الأطفال: " + children,
      "المكتب: " + v("office"), "الاسم: " + v("name"), "الهاتف: " + phone,
      v("notes") ? "ملاحظات: " + v("notes") : ""
    ].filter(Boolean);
    location.href = "https://wa.me/" + A.phones[v("line")].intl + "?text=" + encodeURIComponent(lines.join("\n"));
  });
  toggleAirline();
})();
