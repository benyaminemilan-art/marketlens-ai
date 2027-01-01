export type Lang = "ar" | "fr";

const ar = {
  capture: "تسجيل", observations: "الملاحظات", settings: "الإعدادات", signOut: "خروج",
  email: "البريد الإلكتروني", password: "كلمة المرور", signIn: "دخول", loginFailed: "تعذر الدخول. تحقق من البيانات.",
  date: "التاريخ", area: "المنطقة", category: "فئة المنتج", product: "المنتج", size: "حجم العبوة",
  source: "مصدر الملاحظة", retailer: "تاجر", consumer_via_retailer: "مستهلك (نقلاً عن تاجر)", field_observation: "ملاحظة ميدانية شخصية",
  retailerCode: "رمز التاجر", feedback: "نوع الملاحظة", statement: "العبارة الأصلية كما قيلت",
  statementHint: "اكتب أو استعمل ميكروفون لوحة المفاتيح", severity: "درجة الأهمية", low: "منخفضة", medium: "متوسطة", high: "عالية",
  notes: "ملاحظات المتابعة", more: "تفاصيل اختيارية", save: "حفظ", saving: "جارٍ الحفظ…", saved: "تم الحفظ",
  saveFailed: "لم يتم الحفظ. بقيت المسودة على الجهاز، أعد المحاولة.", missing: "أكمل الحقول الناقصة",
  setupFirst: "أضف منطقة ومنتجاً وحجم عبوة من الإعدادات أولاً.", search: "بحث في النص", noResults: "لا توجد ملاحظات",
  edit: "تعديل", del: "حذف", restore: "استرجاع", deleted: "المحذوفة", history: "السجل السابق", sample: "بيانات تجريبية خيالية",
  add: "إضافة", areas: "المناطق", categories: "فئات المنتجات", products: "المنتجات", sizes: "أحجام العبوات",
  retailers: "التجار (رموز فقط، دون أسماء أو هواتف)", feedbacks: "أنواع الملاحظات", nameAr: "الاسم بالعربية", nameFr: "الاسم بالفرنسية (اختياري)",
  name: "الاسم", export: "التصدير والنسخ الاحتياطي", csv: "تنزيل CSV", json: "نسخة كاملة JSON", importJson: "استرجاع من JSON",
  imported: "تم الاسترجاع", importFailed: "فشل الاسترجاع", loadSample: "تحميل بيانات تجريبية", removeSample: "حذف البيانات التجريبية",
  older: "أقدم", newer: "أحدث", failed: "تعذرت العملية",
  analysis: "التحليل", noAnalysis: "لا يوجد تحليل بعد. اطلبه من Claude في المحادثة.", analysisPending: "التحليل قيد الإنجاز.",
  analysisFailed: "تعذر التحليل. اطلبه من جديد.", aiWarning: "من إنتاج الذكاء الاصطناعي، راجعه قبل اعتماده", stale: "قديم: تغيرت الملاحظة بعد هذا التحليل",
  sentiment: "الانطباع", positive: "إيجابي", neutral: "محايد", negative: "سلبي", unclear: "غير واضح", mainIssue: "المشكلة الرئيسية",
  customerSaid: "ما قاله الزبون أو التاجر", objection: "الاعتراض", hypotheses: "فرضيات الأسباب", hypothesis: "فرضية غير مؤكدة",
  confidence: "الثقة", verify: "للتحقق", productContext: "سياق المنتج", marketContext: "سياق السوق", fieldAction: "الإجراء الميداني المقترح",
  evidence: "الأدلة من النص", uncertainty: "ما لا نعرفه", missingInfo: "معلومات ناقصة",
};

const fr: typeof ar = {
  capture: "Saisir", observations: "Observations", settings: "Réglages", signOut: "Quitter",
  email: "E-mail", password: "Mot de passe", signIn: "Connexion", loginFailed: "Connexion impossible. Vérifiez vos identifiants.",
  date: "Date", area: "Zone", category: "Catégorie", product: "Produit", size: "Conditionnement",
  source: "Source", retailer: "Détaillant", consumer_via_retailer: "Consommateur (rapporté par le détaillant)", field_observation: "Observation personnelle",
  retailerCode: "Code détaillant", feedback: "Type de retour", statement: "Propos exacts",
  statementHint: "Tapez ou utilisez le micro du clavier", severity: "Gravité", low: "Faible", medium: "Moyenne", high: "Élevée",
  notes: "Notes de suivi", more: "Champs facultatifs", save: "Enregistrer", saving: "Enregistrement…", saved: "Enregistré",
  saveFailed: "Non enregistré. Le brouillon reste sur l'appareil, réessayez.", missing: "Complétez les champs manquants",
  setupFirst: "Ajoutez d'abord une zone, un produit et un conditionnement dans les réglages.", search: "Rechercher dans le texte", noResults: "Aucune observation",
  edit: "Modifier", del: "Supprimer", restore: "Restaurer", deleted: "Supprimées", history: "Versions précédentes", sample: "Données fictives d'exemple",
  add: "Ajouter", areas: "Zones", categories: "Catégories de produits", products: "Produits", sizes: "Conditionnements",
  retailers: "Détaillants (codes seulement, ni noms ni téléphones)", feedbacks: "Types de retour", nameAr: "Nom en arabe", nameFr: "Nom en français (facultatif)",
  name: "Nom", export: "Export et sauvegarde", csv: "Télécharger CSV", json: "Sauvegarde JSON complète", importJson: "Restaurer depuis JSON",
  imported: "Restauration terminée", importFailed: "Échec de la restauration", loadSample: "Charger des exemples", removeSample: "Supprimer les exemples",
  older: "Plus anciennes", newer: "Plus récentes", failed: "Opération impossible",
  analysis: "Analyse", noAnalysis: "Pas encore d'analyse. Demandez-la à Claude dans la conversation.", analysisPending: "Analyse en cours.",
  analysisFailed: "Analyse impossible. Redemandez-la.", aiWarning: "Produit par une IA, à vérifier", stale: "Ancienne : l'observation a changé depuis",
  sentiment: "Sentiment", positive: "Positif", neutral: "Neutre", negative: "Négatif", unclear: "Incertain", mainIssue: "Problème principal",
  customerSaid: "Propos du client ou détaillant", objection: "Objection", hypotheses: "Hypothèses de causes", hypothesis: "Hypothèse non vérifiée",
  confidence: "Confiance", verify: "À vérifier", productContext: "Contexte produit", marketContext: "Contexte marché", fieldAction: "Action terrain proposée",
  evidence: "Éléments tirés du texte", uncertainty: "Incertitudes", missingInfo: "Informations manquantes",
};

export type Dict = typeof ar;
export const dict: Record<Lang, Dict> = { ar, fr };
