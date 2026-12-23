// Terms and privacy: the text in the visitor's language.
KIT.start(() => KIT.$$("article").forEach(a => { a.hidden = a.dataset.l !== KIT.L; }));
