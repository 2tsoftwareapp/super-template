import type { CSSProperties, ReactNode } from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const COLORS = { ink: "#14231c", paper: "#f5f5eb", mint: "#b8dec6", muted: "#a9b8ae" };
const FPS = 60;
const SCREEN_STYLE: CSSProperties = {
  width: "100%",
  display: "block",
  borderRadius: 12,
  boxShadow: "0 24px 60px #00000035",
};

function Reveal({
  children,
  delay = 0,
  style,
}: {
  children: ReactNode;
  delay?: number;
  style?: CSSProperties;
}) {
  const frame = useCurrentFrame();
  const enter = spring({ frame: frame - delay, fps: FPS, config: { damping: 24, stiffness: 90 } });
  return (
    <div style={{ ...style, opacity: enter, transform: `translateY(${(1 - enter) * 52}px)` }}>
      {children}
    </div>
  );
}

function Scene({
  children,
  duration,
  light = false,
}: {
  children: ReactNode;
  duration: number;
  light?: boolean;
}) {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 28, duration - 28, duration], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        opacity,
        background: light ? COLORS.paper : COLORS.ink,
        color: light ? COLORS.ink : COLORS.paper,
        padding: "68px 88px",
      }}
    >
      {children}
    </AbsoluteFill>
  );
}

function Heading({ children }: { children: ReactNode }) {
  return (
    <h1
      style={{
        fontSize: 94,
        lineHeight: 1.04,
        fontWeight: 650,
        letterSpacing: "-0.035em",
        margin: "0 0 32px",
        whiteSpace: "pre-line",
      }}
    >
      {children}
    </h1>
  );
}

function Phone({ name, delay = 0 }: { name: string; delay?: number }) {
  return (
    <Reveal delay={delay} style={{ width: 272 }}>
      <div
        style={{
          padding: 9,
          borderRadius: 34,
          background: "#17251e",
          boxShadow: "0 28px 50px #14231c25",
        }}
      >
        <Img
          src={staticFile(`screenshots/${name}.png`)}
          style={{ width: "100%", display: "block", borderRadius: 26 }}
        />
      </div>
    </Reveal>
  );
}

function Intro() {
  return (
    <Scene duration={360}>
      <div style={{ fontSize: 28, color: COLORS.mint, marginBottom: 95 }}>Super Template</div>
      <div style={{ width: 700 }}>
        <Reveal>
          <Heading>{"One backend.\nEvery surface."}</Heading>
        </Reveal>
        <Reveal delay={14}>
          <p style={{ fontSize: 30, lineHeight: 1.5, color: COLORS.muted, maxWidth: 560 }}>
            Web and admin in Next.js.
            <br />
            Mobile in Flutter. Powered by NestJS.
          </p>
        </Reveal>
      </div>
      <Reveal delay={22} style={{ position: "absolute", width: 1020, top: 210, left: 865 }}>
        <Img src={staticFile("screenshots/admin-dashboard.png")} style={SCREEN_STYLE} />
      </Reveal>
      <Reveal delay={38} style={{ position: "absolute", width: 760, top: 575, left: 1030 }}>
        <Img src={staticFile("screenshots/web-home.png")} style={SCREEN_STYLE} />
      </Reveal>
      <div style={{ position: "absolute", bottom: 72, color: COLORS.muted, fontSize: 22 }}>
        NestJS / Next.js / Flutter / PostgreSQL
      </div>
    </Scene>
  );
}

function Admin() {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 420], [1, 1.035], { extrapolateRight: "clamp" });
  return (
    <Scene duration={420} light>
      <Reveal>
        <Heading>Operations, in view.</Heading>
      </Reveal>
      <Reveal delay={12}>
        <p style={{ fontSize: 28, margin: 0 }}>Manage accounts. Inspect files. Follow the queue.</p>
      </Reveal>
      <Reveal
        delay={22}
        style={{
          position: "absolute",
          left: 290,
          right: 290,
          top: 290,
          height: 650,
          overflow: "hidden",
          borderRadius: 12,
        }}
      >
        <Img
          src={staticFile("screenshots/admin-users.png")}
          style={{ ...SCREEN_STYLE, transform: `scale(${scale})`, transformOrigin: "top center" }}
        />
      </Reveal>
      <div
        style={{
          position: "absolute",
          bottom: 64,
          left: 88,
          right: 88,
          display: "flex",
          justifyContent: "space-between",
          fontSize: 22,
        }}
      >
        <span>Shared components · Light & dark themes</span>
        <span>Next.js admin</span>
      </div>
    </Scene>
  );
}

function Mobile() {
  return (
    <Scene duration={480} light>
      <div style={{ position: "absolute", top: 280, left: 88, width: 610 }}>
        <Reveal>
          <Heading>{"The same API.\nOn mobile."}</Heading>
        </Reveal>
        <Reveal delay={16}>
          <p style={{ fontSize: 29, lineHeight: 1.55, maxWidth: 490 }}>
            Sign in, open your account,
            <br />
            and read notifications.
            <br />A real Flutter client.
          </p>
        </Reveal>
        <Reveal delay={28}>
          <p style={{ fontSize: 21, marginTop: 56, color: "#4c6254" }}>
            Captured on iOS simulator
            <br />
            Connected to the local API
          </p>
        </Reveal>
      </div>
      <div
        style={{
          position: "absolute",
          left: 810,
          top: 205,
          display: "flex",
          alignItems: "center",
          gap: 38,
        }}
      >
        <Phone name="mobile-login" delay={18} />
        <div style={{ marginTop: -75 }}>
          <Phone name="mobile-home" delay={30} />
        </div>
        <Phone name="mobile-notifications" delay={42} />
      </div>
    </Scene>
  );
}

function Closing() {
  const frame = useCurrentFrame();
  const width = interpolate(frame, [30, 115], [0, 740], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <Scene duration={360}>
      <Reveal>
        <div style={{ fontSize: 28, color: COLORS.mint, marginBottom: 96 }}>Super Template</div>
        <Heading>{"Start locally.\nBuild your product."}</Heading>
      </Reveal>
      <Reveal delay={18}>
        <div style={{ marginTop: 60, fontFamily: "monospace", fontSize: 32, lineHeight: 1.9 }}>
          <div>
            <span style={{ color: COLORS.mint }}>$ </span>bun install
          </div>
          <div>
            <span style={{ color: COLORS.mint }}>$ </span>cp .env.example .env
          </div>
          <div>
            <span style={{ color: COLORS.mint }}>$ </span>bun run bootstrap
          </div>
          <div>
            <span style={{ color: COLORS.mint }}>$ </span>bun run dev:all
          </div>
        </div>
      </Reveal>
      <div style={{ position: "absolute", left: 1070, top: 355, width: 620 }}>
        <Reveal delay={30}>
          <div style={{ color: COLORS.mint, fontSize: 44, lineHeight: 1.5 }}>
            Web / Admin / Mobile
          </div>
          <div style={{ marginTop: 45, fontSize: 34 }}>NestJS API</div>
          <div style={{ marginTop: 45, fontSize: 34 }}>PostgreSQL + Worker</div>
        </Reveal>
      </div>
      <div
        style={{
          position: "absolute",
          left: 88,
          bottom: 150,
          height: 2,
          width,
          background: COLORS.mint,
        }}
      />
      <div style={{ position: "absolute", bottom: 76, fontSize: 22, color: COLORS.muted }}>
        Screenshot-based product tour · Source included in scripts/demo
      </div>
    </Scene>
  );
}

export function ProductDemo() {
  const { width } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: COLORS.ink, fontFamily: "Arial, sans-serif", width }}>
      <Sequence from={0} durationInFrames={360}>
        <Intro />
      </Sequence>
      <Sequence from={330} durationInFrames={420}>
        <Admin />
      </Sequence>
      <Sequence from={720} durationInFrames={480}>
        <Mobile />
      </Sequence>
      <Sequence from={1170} durationInFrames={360}>
        <Closing />
      </Sequence>
    </AbsoluteFill>
  );
}
