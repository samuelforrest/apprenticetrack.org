// The downloadable cover letter. Loaded only when someone clicks "Download PDF".
import { Document, Font, Page, StyleSheet, Text, View } from "@react-pdf/renderer";

import { body, salutation, signOff, type CoverLetter } from "@/lib/cover-letter";

Font.registerHyphenationCallback((word) => [word]);

const styles = StyleSheet.create({
  page: { paddingVertical: 56, paddingHorizontal: 64, fontFamily: "Helvetica", fontSize: 11, lineHeight: 1.45, color: "#111" },
  sender: { alignItems: "flex-end", marginBottom: 24 },
  name: { fontFamily: "Helvetica-Bold", fontSize: 13 },
  muted: { color: "#444" },
  date: { marginBottom: 18 },
  paragraph: { marginBottom: 10 },
});

export function CoverLetterDocument({ letter }: { letter: CoverLetter }) {
  const contact = [letter.email, letter.phone, letter.location].filter((s) => s.trim());
  return (
    <Document title={`${letter.name || "Cover"} letter`} author={letter.name} creator="ApprenticeTrack cover letter builder">
      <Page size="A4" style={styles.page}>
        <View style={styles.sender}>
          {letter.name.trim() && <Text style={styles.name}>{letter.name}</Text>}
          {contact.map((c) => (
            <Text key={c} style={styles.muted}>
              {c}
            </Text>
          ))}
        </View>
        {letter.date.trim() && <Text style={styles.date}>{letter.date}</Text>}
        <Text style={styles.paragraph}>{salutation(letter)}</Text>
        {body(letter).map((p, i) => (
          <Text key={i} style={styles.paragraph}>
            {p}
          </Text>
        ))}
        <Text style={{ marginTop: 6 }}>{signOff(letter)}</Text>
        <Text style={{ marginTop: 18 }}>{letter.name}</Text>
      </Page>
    </Document>
  );
}
