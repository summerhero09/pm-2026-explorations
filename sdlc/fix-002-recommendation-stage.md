# FIX-002 · Filter explicit stage mismatches

**Follow-up to [FEAT-024 · Onboarding interests](feat-024-onboarding-interests.md).** Stage fit takes precedence over weighted preferences and exploration links in personalized recommendations.

**Reproduction.** Select **Senior** and **Aid & scholarships**. Junior Jumpstart is tagged only for juniors, but its **Cost & aid** decision tag previously made it eligible for **Worth a look**.

**Decision.** Apply a stage filter before scoring or selecting exploration cards. When the student selects Junior or Senior, exclude events tagged only for the other stage. Events tagged for both stages and events with no stage tag proceed through the usual matching rules. **Still exploring** also uses the usual rules. **All events** continues to show the catalog under the student's active filters.

**Checks.** Confirm Junior Jumpstart is absent from both personalized sections for a senior and can appear for a junior. Verify that a direct topic or academic match cannot override an explicit mismatch, and that the exploration section shows fewer than two cards when only one qualifies.

[FIX-002 recommendation UML](https://www.figma.com/design/CxEvaAxJRDv6sz5tnzxk8W?node-id=24-2) · [FEAT-024 baseline UML](https://www.figma.com/design/CxEvaAxJRDv6sz5tnzxk8W?node-id=22-2)
