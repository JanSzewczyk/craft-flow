import { Body, Column, Container, Heading, Hr, Html, Row, Section, Text } from "@react-email/components";

interface ContactEmailProps {
  data: {
    name: string;
    email: string;
    subject: string;
    message: string;
  };
}

const subjectLabels: Record<string, string> = {
  demo: "Prezentacja systemu (Demo)",
  other: "Inne",
  pricing: "Zapytanie o cennik",
  support: "Pomoc techniczna"
};

export function ContactEmail({ data }: ContactEmailProps) {
  const subjectLabel = subjectLabels[data.subject] || data.subject;

  return (
    <Html lang="pl">
      <Body style={body}>
        <Container style={container}>
          <Heading style={heading}>Nowa wiadomość z formularza kontaktowego</Heading>

          <Section style={section}>
            <Row style={row}>
              <Column style={labelColumn}>Imię i nazwisko</Column>
              <Column style={valueColumn}>{data.name}</Column>
            </Row>
            <Row style={row}>
              <Column style={labelColumn}>Adres e-mail</Column>
              <Column style={valueColumn}>
                <a href={`mailto:${data.email}`} style={linkStyle}>
                  {data.email}
                </a>
              </Column>
            </Row>
            <Row style={row}>
              <Column style={labelColumn}>Temat</Column>
              <Column style={valueColumn}>{subjectLabel}</Column>
            </Row>
            <Row style={row}>
              <Column style={labelColumnVertical}>Wiadomość</Column>
              <Column style={valueColumn}>
                <Text style={messageText}>{data.message}</Text>
              </Column>
            </Row>
          </Section>

          <Hr style={hr} />
          <Text style={footer}>Wiadomość wysłana z formularza kontaktowego CraftFlow</Text>
        </Container>
      </Body>
    </Html>
  );
}

const body = {
  backgroundColor: "#ffffff",
  fontFamily: "sans-serif",
  margin: "0"
};

const container = {
  margin: "0 auto",
  maxWidth: "600px",
  padding: "24px"
};

const heading = {
  color: "#111827",
  fontSize: "24px",
  fontWeight: "bold",
  marginBottom: "24px"
};

const section = {
  marginBottom: "24px"
};

const row = {
  borderBottom: "1px solid #e5e7eb"
};

const labelColumn = {
  backgroundColor: "#f9fafb",
  color: "#374151",
  fontSize: "14px",
  fontWeight: "bold",
  padding: "12px",
  width: "30%"
};

const labelColumnVertical = {
  backgroundColor: "#f9fafb",
  color: "#374151",
  fontSize: "14px",
  fontWeight: "bold",
  padding: "12px",
  verticalAlign: "top",
  width: "30%"
};

const valueColumn = {
  color: "#111827",
  fontSize: "14px",
  padding: "12px",
  width: "70%",
  wordBreak: "break-word" as const
};

const messageText = {
  whiteSpace: "pre-wrap" as const
};

const linkStyle = {
  color: "#2563eb",
  textDecoration: "underline"
};

const hr = {
  borderColor: "#e5e7eb",
  margin: "24px 0"
};

const footer = {
  color: "#6b7280",
  fontSize: "12px",
  textAlign: "center" as const
};
