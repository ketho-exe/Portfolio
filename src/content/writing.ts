/**
 * Technical writing. Same rules as the rest of src/content (AGENTS.md): no invented anecdotes,
 * metrics or capabilities. Every technical claim must match the code it describes.
 *
 * Inline text supports `[label](/path/)` links and `code` spans; nothing else.
 * `published` / `updated` are ISO dates set by the owner on release. Leave them out until then.
 */

export type ArticleBlock =
  | { p: string }
  | { ul: string[] }
  | { code: string; caption: string };

export type Article = {
  slug: string;
  title: string;
  /** Shorter title for the <title> tag (the template adds the site name). */
  metaTitle: string;
  description: string;
  topics: string[];
  published?: string;
  updated?: string;
  sections: { id: string; heading: string; blocks: ArticleBlock[] }[];
  /** Further reading shown at the end, in order. */
  related: { href: string; label: string; body: string }[];
};

const SOURCE = "https://github.com/ketho-exe/Portfolio";

export const articles: Article[] = [
  {
    slug: "extracting-invoice-fields-in-the-browser",
    title: "Extracting invoice fields from PDFs in the browser",
    metaTitle: "Browser PDF invoice extraction with OCR",
    description:
      "How the Automation Playground extracts invoice fields with PDF.js, English OCR and pattern rules, and when it pauses for human review.",
    topics: ["Document extraction", "OCR", "Workflow automation", "Human review"],
    sections: [
      {
        id: "overview",
        heading: "What the workflow does",
        blocks: [
          {
            p: "The invoice workflow in the [Automation Playground](/playground/) extracts the supplier, invoice number, dates, net amount, VAT, total and currency. Your browser reads the file on your device and keeps it there. The site's Content Security Policy also restricts network connections to the site itself.",
          },
          {
            ul: [
              "Read the PDF's embedded text and fall back to English OCR if there is too little text.",
              "Use pattern rules to extract individual values and score each field.",
              "Pause for a person if any of the four fields checked for review scores below 0.8. Validate the data after that decision.",
            ],
          },
        ],
      },
      {
        id: "example",
        heading: "A clearly labelled invoice",
        blocks: [
          {
            p: "The homepage shows the workflow's \"Clear invoice\" sample, `brightline-inv-20431.pdf`, run when the site builds. The sample supplies the text directly. Field extraction, scoring and validation use the same rules as files you open in the browser.",
          },
          {
            code: [
              "INVOICE",
              "Supplier: Brightline Office Supplies Ltd",
              "Invoice number: INV-20431",
              "Invoice date: 2026-03-04",
              "Due date: 2026-04-03",
              "",
              "Printer paper (10 boxes)      £185.00",
              "Toner cartridges (2)          £96.40",
              "Subtotal: £281.40",
              "VAT (20%): £56.28",
              "Total due: £337.68",
            ].join("\n"),
            caption: "The \"Clear invoice\" sample text (synthetic).",
          },
          {
            code: [
              "supplier       Brightline Office Supplies Ltd   0.96",
              "invoiceNumber  INV-20431                        0.96",
              "invoiceDate    2026-03-04                       0.96",
              "dueDate        2026-04-03                       0.96",
              "currency       GBP                              0.96",
              "net            281.4                            0.96",
              "vat            56.28                            0.96",
              "total          337.68                           0.96",
            ].join("\n"),
            caption: "What the rules extract, with each field's confidence.",
          },
          {
            p: "The labels identify the supplier, invoice number, dates and amounts. The pound symbol identifies the currency as GBP. All eight fields score 0.96, so the four scores that control review clear the 0.8 threshold. The demo skips review, validates the fields and returns \"Ready for approval\".",
          },
        ],
      },
      {
        id: "text",
        heading: "PDF text layer first, English OCR second",
        blocks: [
          {
            p: "PDF.js reads embedded text from the first five pages and joins the extracted items, preserving the line breaks the library reports. A font with an unusual encoding can produce garbled characters, and the stored reading order can differ from the visual order.",
          },
          {
            p: "If the text layer yields fewer than 20 readable (non-space) characters, the PDF is treated as a scan. The first 3 pages are rendered to a canvas at up to 2.5× scale, capped at roughly 2,400 pixels wide, and passed to Tesseract.js with its English model. PNG, JPG and WebP images go straight to OCR. Both libraries and the OCR model are served from this site and only loaded when a file needs them.",
          },
          {
            p: "If extraction yields fewer than 20 non-space characters, the workflow stops with \"No readable text found\". The \"Unreadable scan\" sample shows that outcome.",
          },
          {
            p: "Before field extraction, the workflow trims lines, reduces repeated spaces to a two-space gap, collapses blank lines and caps the text at 20,000 characters. The file limit is 10 MB.",
          },
        ],
      },
      {
        id: "rules",
        heading: "How the rules score each field",
        blocks: [
          {
            p: "The parser reads the text line by line and gives higher scores to values with explicit labels. Some fields also have fallback rules based on where the value appears.",
          },
          {
            ul: [
              "The supplier comes from a `Supplier:` or `From:` line (0.96). The fallback is the first line after excluding document titles such as \"Invoice\" or \"Delivery note\" (0.7).",
              "The invoice number comes from `Invoice no.`, `Invoice number` or `Invoice #` (0.96). A `Ref` or `Reference` line scores 0.7.",
              "The invoice date comes from an `Invoice date:` or `Date:` line (0.96). The fallback is the first date on a line outside those starting with \"Due\" (0.7). The parser stores dates as YYYY-MM-DD and reads slash-separated dates in UK order.",
              "A labelled `Due:` or `Due date:` line supplies the due date.",
              "The total comes from the last amount on the first line beginning with a supported label like \"Total due\" or \"Amount due\" (0.96). As a fallback, the largest amount in the text scores 0.6.",
              "Lines starting with \"Subtotal\" or \"Net\" supply the net amount. A line starting with \"VAT\" supplies VAT.",
              "The first £, € or $ symbol supplies the currency. The fallback is a GBP, EUR or USD code.",
            ],
          },
          {
            p: "The amount pattern looks for two decimal places or comma-separated thousands. It skips whole numbers such as the 10 in \"10 boxes\". The parser looks for labels at the start of each line, so \"Subtotal: £281.40\" goes into the net field. Unmatched fields stay empty and score 0.",
          },
          {
            p: "Each rule assigns a fixed score that records how it found the value. The workflow uses these scores as a heuristic to decide which runs need a review.",
          },
        ],
      },
      {
        id: "review",
        heading: "When a person reviews",
        blocks: [
          {
            p: "Four fields determine whether the run pauses for review. The supplier, invoice number, invoice date and total must each score at least 0.8 to proceed directly to validation. A lower score pauses the run at \"Check uncertain fields\". The reviewer can open the extracted text, check and correct the listed fields, then confirm or reject the document. The workflow checks the type of each correction before continuing.",
          },
          {
            p: "The synthetic \"Unclear layout\" sample represents a scan. It labels VAT and uses headings such as \"Ref\" that trigger the fallback rules for other fields.",
          },
          {
            code: [
              "Northgate Cleaning Services",
              "Unit 4, Example Park",
              "",
              "Ref 88213",
              "Issued 3 March 2026",
              "",
              "Office cleaning, February     £420.00",
              "VAT                           £84.00",
              "Amount payable                £504.00",
            ].join("\n"),
            caption: "The \"Unclear layout\" sample text (synthetic).",
          },
          {
            p: "The supplier comes from the first line (0.7), the invoice number from `Ref` (0.7) and the date from \"Issued 3 March 2026\" (0.7). No supported total label matches (\"Amount payable\" isn't one of them), so the total falls back to the largest amount detected in the text, £504.00, at 0.6. VAT has a label and scores 0.96, but it isn't one of the four review inputs. All four of those inputs are below 0.8, and the total's 0.6 is the lowest, so the run waits for a person to check them instead of passing guessed values on to approval.",
          },
          {
            p: "The \"Not an invoice\" sample is a delivery note sent in as an invoice. It has a supplier and a date, but no invoice number, amounts or currency, so it pauses too. The reviewer can reject it. If they confirm it as it is, schema validation stops the run and lists the missing invoice number, total and currency.",
          },
          {
            p: "Review directs someone's attention to values the rules had to guess. The validation step checks the final data for both reviewed and unreviewed runs. It checks the invoice number, requires a supplier name at least two characters long and a total of at least 0.01, and requires GBP, EUR or USD. The invoice date must match the YYYY-MM-DD format. That check only looks at the shape of the date.",
          },
        ],
      },
      {
        id: "limits",
        heading: "Limitations",
        blocks: [
          {
            ul: [
              "The rules handle clearly labelled invoices best. Unusual labels fall back to guesses and usually go to review, but a wrong value that carries an explicit label would still score high.",
              "PDF encoding, page layout and OCR errors can all affect the extracted text.",
              "The workflow uses English OCR for up to three PDF pages. It reads embedded text from up to five pages.",
              "Field extraction covers invoice headers and totals.",
              "The parser runs on the device and returns the same fields for the same text.",
            ],
          },
          {
            p: "The professional intake this is modelled on, at an accounting firm, used a hosted OCR service and Azure Functions with an OpenAI integration to name, route and store scanned documents. It's described in the [OCR document intake pipeline case study](/projects/document-intake-pipeline/). The engine, workflow definition and extraction rules behind the playground are covered in the [Automation Playground case study](/projects/automation-playground/), and the code is on [GitHub](" +
              SOURCE +
              ").",
          },
        ],
      },
    ],
    related: [
      {
        href: "/playground/",
        label: "Run the invoice workflow",
        body: "Try the samples, or drop in your own PDF or image. It's read on your device and never uploaded.",
      },
      {
        href: "/projects/document-intake-pipeline/",
        label: "OCR Document Intake Pipeline",
        body: "The professional document intake work at an accounting firm that the workflow recreates.",
      },
      {
        href: "/projects/automation-playground/",
        label: "Automation Playground case study",
        body: "How the workflow engine validates, runs, pauses and resumes workflows, and how it's tested.",
      },
    ],
  },
];

export function getArticle(slug: string): Article | undefined {
  return articles.find((a) => a.slug === slug);
}

/** Words across headings and text, for a reading-time estimate. */
export function articleWords(a: Article): number {
  const text = a.sections
    .flatMap((s) => [s.heading, ...s.blocks.flatMap((b) => ("p" in b ? [b.p] : "ul" in b ? b.ul : [b.code]))])
    .join(" ");
  return text.split(/\s+/).filter(Boolean).length;
}

export const readingMinutes = (a: Article) => Math.max(1, Math.round(articleWords(a) / 220));
