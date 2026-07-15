<!--
═══════════════════════════════════════════════════════════════════════════════
WORKFLOW FOR CREATING NEW PATTERN EXAMPLES
═══════════════════════════════════════════════════════════════════════════════

When creating a new pattern example file:

1. **Create the example file** with this structure:
   - Title and intro (1-2 sentences)
   - Implementation section (how to build it with Garden components)
   - Examples section (Accessibility issues and Garden adoption opportunities)

2. **Add a row to the SKILL.md routing table** with:
   - Pattern: The pattern name (e.g., "Icon Button")
   - Synonyms: Alternative terms users might use (comma-separated)
   - When to use: Scenarios/contexts that need this pattern (brief)
   - When NOT to use: Anti-patterns or redirects (use "N/A" if none)
   - Example file: Path to this file (e.g., `examples/pattern-name.md`)
   - **Insert the row alphabetically by Pattern name**

3. **Save both files**

The routing information (Synonyms, When to use, When NOT to use) lives ONLY in SKILL.md.
The implementation details and examples live ONLY in the example file.

═══════════════════════════════════════════════════════════════════════════════
TEMPLATE INSTRUCTIONS - DELETE THIS ENTIRE HEADER SECTION BEFORE FINAL OUTPUT
═══════════════════════════════════════════════════════════════════════════════

## Quick Reference

**Severity Levels**: Critical | Medium | Minor

**WCAG Format**: (WCAG 2.2 SC X.X.X)
Examples: (WCAG 2.2 SC 1.3.1 Info and Relationships)
         (WCAG 2.2 SC 4.1.2 Name, Role, Value)
         (WCAG 2.2 SC 2.4.4 Link Purpose in Context)

State the conformance level when it matters. The skill targets AA. SC 2.4.8
Location and SC 2.5.5 Target Size (Enhanced, 44 by 44 CSS pixels) are AAA;
SC 2.5.8 Target Size (Minimum, 24 by 24 CSS pixels or an exception) is AA.
Do not cite the former Parsing criterion, which was removed in WCAG 2.2.

**Version Conditionals**:
  With Garden vX.Y+ (preferred): [explanation]
  With Garden older than vX.Y: [fallback explanation]

**Code Block Languages**: tsx, jsx, css, html

**Scope & Philosophy: HOW vs WHY**

Garden skill examples focus on implementation patterns with Garden components.
Establish the correct semantic or ARIA pattern before applying a Garden API.
Explain enough of the user impact and standard to justify the recommendation.
If the pattern or Garden behavior cannot be verified, say so and require a
runtime/manual check instead of inventing a handoff.

In your examples:
- ✅ SHOW: How to implement with Garden components (`<Span hidden role="status">`)
- ✅ SHOW: What ARIA attributes to use in the code
- ✅ SHOW: Garden-specific patterns and version conditionals
- ✅ EXPLAIN: Why the chosen semantics affect users and when an alternative fits
- ❌ DON'T CLAIM: Conformance or assistive-technology support without evidence

**Intro Tone**:
- For audit/review: "You are reviewing instances of..."
- For implementation: "You are suggesting how to implement..."

**File Structure**:
Each example file contains:
1. Title and intro (1-2 sentences)
2. Implementation - HOW to build it correctly with Garden components
3. Examples - Concrete code patterns showing accessibility issues and fixes

**Example Structure Template**:
All examples (both "Accessibility issues" and "Garden adoption opportunities") follow this structure:

#### Example {{N}}: {{PATTERN_OR_ISSUE_DESCRIPTION}}

<!-- Title format: Describe what you'll encounter, not the action of reviewing.
Examples:
- "Icon button without accessible name" (not "Reviewing a basic icon button")
- "Garden Tabs component used for navigation" (not "Reviewing tabs for navigation")
- "Icon button with conflicting ARIA label" (not "Reviewing icon button with conflicts")
Be specific about the issue or misuse pattern. -->

**User**: "{{NATURAL_LANGUAGE_REQUEST}}"

```{{LANGUAGE_TAG}}
{{CODE_SHOWING_ISSUE}}
```

**Your Response**:

"I've identified {{an accessibility issue | accessibility issues | an opportunity to improve}} this code:

**{{SEVERITY}} issue:**

1. **{{ISSUE_TITLE}}** (WCAG 2.2 SC {{X.X.X}})
   - {{Explanation}}

   **Fix if Garden {{^VERSION}} is available (preferred)**: {{Explanation}}

   ```{{LANGUAGE_TAG}}
   {{CORRECTED_CODE}}
   ```

   **Fix if Garden {{^VERSION}} is not available**: {{Explanation}}

   ```{{LANGUAGE_TAG}}
   {{FALLBACK_CODE}}
   ```

   Translation key example{{s}} (optional):
   <!-- Include when fix uses translated strings via t() or translate().
   Use singular "example" for one key, plural "examples" for multiple. -->

   ```yml
   - translation:
       key: "{{translation.key}}"
       title: "{{Description}}"
       value: "{{English text}}"
   ```

   **Important** (optional):
   <!-- Inline explanation of WHY parts of fix are critical, choices to make, or anti-patterns.
   Format: Paragraph or numbered list. Immediately after fix code. -->

   {{Explanation}}

   **Key accessibility requirements** (optional):
   <!-- Standalone checklist AFTER all fix code. Include when: multiple non-obvious steps,
   placement matters, common mistakes to call out, optional enhancements.
   Format: Bullet list. Skip both Important and this when fix is self-explanatory. -->

   - **{{REQUIREMENT}}**: {{Why it matters}}
   - **{{REQUIREMENT}}**: {{Why it matters}}

   **Reference** (optional):

   **{{Article Title, by Author}}**: <{{URL}}>

"

═══════════════════════════════════════════════════════════════════════════════
END HEADER - DELETE ABOVE BEFORE FINAL OUTPUT
═══════════════════════════════════════════════════════════════════════════════
-->

# Pattern: Garden {{PATTERN_NAME}}

{{1-2_SENTENCE_INTRO}}

<!-- Choose tone: "You are reviewing instances of the Garden <Component>..." for audits, or "You are suggesting how to implement [pattern] with proper accessibility support using Garden components." for implementations -->

<!-- =========================================================================
REQUIRED SECTION - Implementation
This section explains how to build the pattern correctly with Garden components.
Each concept has an intro line followed by bullets.

VOICE: Use second person ("you") to address the agent directly. This makes it clear that
the Implementation section contains instructions for guiding developers rather
than code to show users. The Examples section shows what the agent should say.

Examples of second-person voice:
- "When you encounter this pattern, recommend..."
- "You should guide developers to..."
- "When reviewing this component, check that..."

Avoid imperative/third person like:
- "Use the component..." (unclear who should use it)
- "Provide an accessible name..." (sounds like code documentation)
========================================================================= -->

## Implementation

<!-- How to implement correctly, including Garden version constraints.
Each concept has an intro line followed by bullets.
Use second person ("you") to address the agent. -->

When you encounter this pattern, you should recommend:

- {{GUIDANCE_POINT_1}}
- {{GUIDANCE_POINT_2}}

When implementing this pattern, you should guide developers to:

- With Garden v{{VERSION}}+: {{guidance}}
- With Garden older than v{{VERSION}}: {{fallback guidance}}

<!-- =========================================================================
REQUIRED SECTION - Examples
Two categories: Accessibility issues (first), then Garden adoption opportunities (second).
Both categories are accessibility-focused - one addresses current problems, the other
prevents future ones by adopting components with built-in accessibility support.
========================================================================= -->

## Examples

### Accessibility issues

<!-- Current accessibility problems that break the experience for users with disabilities.
Examples: Missing labels, incorrect ARIA, wrong component usage, missing context.
Garden components may be used incorrectly, or custom/raw HTML without accessibility support.
Severity: Typically Critical or Medium.
Provide 2-4 examples showing escalating complexity (simple → complex).

Follow the "Example Structure Template" defined in the header above.
Each example heading must have a unique descriptive title summarizing the scenario. -->

<!-- See "Example Structure Template" in header for complete structure.
Provide 2-4 examples showing escalating complexity (simple → complex). -->

#### Example 1: {{PATTERN_OR_ISSUE_DESCRIPTION}}

<!-- Follow Example Structure Template from header -->

#### Example 2: {{PATTERN_OR_ISSUE_DESCRIPTION}}

<!-- Follow Example Structure Template from header -->

### Garden adoption opportunities

<!-- OPTIONAL SECTION
Preventive accessibility strategy: migrating to components with built-in accessibility.
Code that is currently accessible but uses custom components instead of Garden. While the
current implementation works, adopting Garden reduces risk of future accessibility issues
because Garden components have accessibility baked in. This is both a design system best
practice AND an accessibility best practice.
Severity: Typically Minor (current code works, but future maintenance risk).
Provide 1-2 examples.
IMPORTANT: Continue example numbering from Accessibility issues section (don't restart at 1).

Follow the "Example Structure Template" defined in the header above, with these adjustments:
- Response starts with: "I've identified an opportunity to improve this code:"
- Severity is typically: "Minor issue:"
- Issue title is typically: "Not using Garden components" -->

#### Example {{N}}: {{PATTERN_OR_ISSUE_DESCRIPTION}}

<!-- Follow Example Structure Template from header (with Garden adoption adjustments noted above) -->

<!-- =========================================================================
OPTIONAL SECTION - Related patterns
**DIRECTIVE: When you reach this section, you MUST immediately read all linked 
files using the Read tool before proceeding with your response.** This ensures 
you provide complete guidance that spans multiple patterns.
========================================================================= -->

## Related patterns

<!-- Only include this section if your pattern frequently combines with other patterns.
This section contains IMMEDIATE ACTION items, not future conditional guidance.
Upon reaching this section, read ALL linked files now.

Examples of when to include:
- Live regions often use visually-hidden content
- Visually-hidden content sometimes needs live region announcements
- Icon buttons might need tooltips for additional context

VOICE: Use imperative, immediate language. These are direct commands to read files NOW,
not conditional future guidance.

Format: **Pattern name**: Brief explanation of how patterns combine, then immediate read directive.
Example: **Dynamic announcements**: Visually-hidden content often changes dynamically and needs screen reader announcements. Read [live-regions.md](./live-regions.md) now for guidance on role and aria-live attributes. -->

**{{RELATED_PATTERN_NAME}}**: {{BRIEF_EXPLANATION_OF_HOW_PATTERNS_COMBINE}}. Read [{{filename}}.md](./{{filename}}.md) now for {{WHAT_GUIDANCE_THAT_FILE_PROVIDES}}.
