import "server-only";

import { ImageResponse } from "next/og";

// Render at 2x so text and embedded screenshots stay crisp when the
// downloaded PNG is viewed at full size or zoomed in.
const SCALE = 2;
const s = (px: number) => Math.round(px * SCALE);

// All layout math below happens in these "logical" (pre-scale) units, then
// gets scaled once at the very end — keeps the height estimate legible.
const CANVAS_WIDTH = 1160;
const CANVAS_PADDING = 40;
const SECTION_GAP = 20;
const IMAGE_ROW_GAP = 20;
const IMAGE_BOX_HEIGHT = 400;
const HEADER_HEIGHT = 60;
const CONTACT_ROWS_HEIGHT = 190; // Email+Number row, then Password row, plus the gap between them
const IMAGES_SECTION_MARGIN_TOP = 8;
const IMAGES_SECTION_HEIGHT = 16 + 10 + IMAGE_BOX_HEIGHT; // label + gap + box
const DESCRIPTION_PADDING_V = 18 * 2;
const DESCRIPTION_LABEL_HEIGHT = 16;
const DESCRIPTION_LABEL_GAP = 8;
const DESCRIPTION_FONT_SIZE = 18;
const DESCRIPTION_LINE_HEIGHT = DESCRIPTION_FONT_SIZE * 1.4;
// Conservative (i.e. undercounts characters per line) so wrapping is never
// underestimated — better to leave a little extra blank canvas than to
// clip real content.
const DESCRIPTION_CHARS_PER_LINE = 65;
// A render at any real size can drift slightly from this estimate
// (font metrics, kerning); pad the canvas rather than risk clipping.
const SAFETY_BUFFER = 40;

const RED = "#dc2626";

function estimateDescriptionBlockHeight(description: string) {
  const wrappedLineCount = description
    .split("\n")
    .reduce(
      (total, line) =>
        total + Math.max(1, Math.ceil(line.length / DESCRIPTION_CHARS_PER_LINE)),
      0
    );
  const textHeight = wrappedLineCount * DESCRIPTION_LINE_HEIGHT;
  return (
    DESCRIPTION_PADDING_V +
    DESCRIPTION_LABEL_HEIGHT +
    DESCRIPTION_LABEL_GAP +
    textHeight
  );
}

// Bypass ImageKit's account-level auto-optimization (it can silently
// downgrade delivered images to a lossier format) so embedded screenshots
// render at their original quality inside the generated PNG.
function fullQuality(url: string) {
  return `${url}${url.includes("?") ? "&" : "?"}tr=orig-true`;
}

function Row({
  label,
  value,
  width,
}: {
  label: string;
  value: string;
  width: string;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width,
        padding: `${s(18)}px ${s(24)}px`,
        backgroundColor: "#18181b",
        borderRadius: s(12),
        border: `${s(1)}px solid #3f1518`,
      }}
    >
      <div
        style={{
          display: "flex",
          fontSize: s(13),
          fontWeight: 700,
          letterSpacing: 1,
          color: RED,
          textTransform: "uppercase",
        }}
      >
        {label}
      </div>
      <div
        style={{
          display: "flex",
          fontSize: s(24),
          color: "#fafafa",
          marginTop: s(6),
          fontFamily: "monospace",
          wordBreak: "break-all",
        }}
      >
        {value}
      </div>
    </div>
  );
}

function ImageBox({
  label,
  src,
  width,
}: {
  label: string;
  src: string;
  width: number;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width,
        gap: s(10),
      }}
    >
      <div
        style={{
          display: "flex",
          fontSize: s(13),
          fontWeight: 700,
          letterSpacing: 1,
          color: RED,
          textTransform: "uppercase",
        }}
      >
        {label}
      </div>
      <div
        style={{
          display: "flex",
          width,
          height: s(IMAGE_BOX_HEIGHT),
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#000000",
          borderRadius: s(12),
          border: `${s(1)}px solid #3f1518`,
          overflow: "hidden",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={fullQuality(src)}
          alt={label}
          width={width - s(2)}
          height={s(IMAGE_BOX_HEIGHT) - s(2)}
          style={{ objectFit: "contain" }}
        />
      </div>
    </div>
  );
}

export async function renderCredentialsImage(params: {
  characterId: string;
  description?: string | null;
  email: string;
  number: string;
  password: string;
  screenshot1Url: string;
  screenshot2Url: string;
  backupCodesUrl?: string | null;
}) {
  const {
    characterId,
    description,
    email,
    number,
    password,
    screenshot1Url,
    screenshot2Url,
    backupCodesUrl,
  } = params;

  const images = [
    { label: "Screenshot 1", src: screenshot1Url },
    { label: "Screenshot 2", src: screenshot2Url },
    ...(backupCodesUrl ? [{ label: "Backup Codes", src: backupCodesUrl }] : []),
  ];
  // Always lay images out on a single row, sizing each box to fit — avoids
  // an unplanned flex-wrap onto a second row that the height estimate below
  // can't account for.
  const canvasWidth = s(CANVAS_WIDTH);
  const availableWidth = canvasWidth - s(CANVAS_PADDING) * 2;
  const imageBoxWidth =
    (availableWidth - s(IMAGE_ROW_GAP) * (images.length - 1)) / images.length;

  const sectionCount = description ? 4 : 3; // header, contact rows, [description], images
  const logicalHeight =
    CANVAS_PADDING * 2 +
    SECTION_GAP * (sectionCount - 1) +
    HEADER_HEIGHT +
    CONTACT_ROWS_HEIGHT +
    (description ? estimateDescriptionBlockHeight(description) : 0) +
    IMAGES_SECTION_MARGIN_TOP +
    IMAGES_SECTION_HEIGHT +
    SAFETY_BUFFER;
  const height = s(logicalHeight);

  const response = new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
          backgroundColor: "#000000",
          padding: s(CANVAS_PADDING),
          gap: s(SECTION_GAP),
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: s(13),
              fontWeight: 700,
              letterSpacing: 1,
              color: RED,
              textTransform: "uppercase",
            }}
          >
            Full Account Details
          </div>
          <div style={{ display: "flex", fontSize: s(34), color: "#fafafa" }}>
            {characterId}
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: s(16) }}>
          <Row label="Email" value={email} width={`calc(50% - ${s(8)}px)`} />
          <Row label="Number" value={number} width={`calc(50% - ${s(8)}px)`} />
          <Row label="In-Game Password" value={password} width="100%" />
        </div>

        {description ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              width: "100%",
              padding: `${s(18)}px ${s(24)}px`,
              backgroundColor: "#18181b",
              borderRadius: s(12),
              border: `${s(1)}px solid #3f1518`,
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: s(13),
                fontWeight: 700,
                letterSpacing: 1,
                color: RED,
                textTransform: "uppercase",
              }}
            >
              Description
            </div>
            <div
              style={{
                display: "flex",
                fontSize: s(DESCRIPTION_FONT_SIZE),
                color: "#e4e4e7",
                marginTop: s(8),
                lineHeight: 1.4,
                whiteSpace: "pre-wrap",
              }}
            >
              {description}
            </div>
          </div>
        ) : null}

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: s(IMAGE_ROW_GAP),
            marginTop: s(8),
          }}
        >
          {images.map((image) => (
            <ImageBox
              key={image.label}
              label={image.label}
              src={image.src}
              width={imageBoxWidth}
            />
          ))}
        </div>
      </div>
    ),
    { width: canvasWidth, height }
  );

  return Buffer.from(await response.arrayBuffer());
}
