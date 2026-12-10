/* Load data, then start the app. */
window.studentTags = function (s) {
  return [s.fg === "yes" && "fgli", s.fw === "yes" && "income", s.grade && s.grade !== "Other" && s.grade.toLowerCase()].filter(Boolean);
};
(function () {
  const app = document.getElementById("app");
  app.innerHTML = '<div class="empty is-loading" style="margin-top:20vh">Loading Commons…</div>';
  window.API.load().then(function (API) {
    const p = API.profile || {};
    window.STUDENT = {
      fullName: p.full_name || (API.user ? API.user.email.split("@")[0] : ""),
      grade: p.stage || "", state: p.state || "", fg: p.first_gen || null, fw: p.need || null,
      topics: p.topics || [], following: p.following || [], communities: p.communities || [],
      academicInterests: p.academic_interests || [], tags: []
    };
    window.STUDENT.tags = window.studentTags(window.STUDENT);
    window.ORG = { cal: p.org_id || null };
    window.startCommons();
  }).catch(function (err) {
    console.error(err);
    app.innerHTML = '<div class="empty" style="margin-top:20vh"><h3>Commons couldn\'t load.</h3><p>Check your connection and refresh. (' + String(err && err.message || err).replace(/[<>&]/g, "") + ')</p></div>';
  });
})();
