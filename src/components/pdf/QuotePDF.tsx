import React from 'react';
import { Document, Page, View, Text, StyleSheet } from '@react-pdf/renderer';
import type { FullQuoteData } from '@/lib/types';

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Helvetica',
    fontSize: 10,
    color: '#1a2744',
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 2,
    borderBottomColor: '#1a2744',
    borderBottomStyle: 'solid',
  },
  companyName: {
    fontSize: 18,
    fontFamily: 'Helvetica-Bold',
    color: '#1a2744',
  },
  companyTagline: {
    fontSize: 8,
    color: '#64748b',
    marginTop: 3,
  },
  quoteLabel: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    color: '#1a2744',
    textAlign: 'right',
  },
  quoteDate: {
    fontSize: 9,
    color: '#64748b',
    textAlign: 'right',
    marginTop: 2,
  },
  section: {
    marginBottom: 18,
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: 'Helvetica-Bold',
    color: '#1a2744',
    marginBottom: 6,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    borderBottomStyle: 'solid',
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 3,
  },
  infoLabel: {
    width: 100,
    fontSize: 9,
    color: '#64748b',
    fontFamily: 'Helvetica-Bold',
  },
  infoValue: {
    fontSize: 9,
    color: '#1a2744',
    flex: 1,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#1a2744',
    padding: 8,
    marginBottom: 0,
  },
  tableHeaderCell: {
    fontSize: 9,
    color: '#ffffff',
    fontFamily: 'Helvetica-Bold',
  },
  tableRow: {
    flexDirection: 'row',
    padding: 7,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    borderBottomStyle: 'solid',
  },
  tableRowAlt: {
    backgroundColor: '#f8fafc',
  },
  tableCell: {
    fontSize: 9,
    color: '#1a2744',
  },
  col1: { flex: 2 },
  col2: { flex: 1, textAlign: 'right' },
  col3: { flex: 1, textAlign: 'right' },
  col4: { flex: 1, textAlign: 'right' },
  totalRow: {
    flexDirection: 'row',
    backgroundColor: '#1a2744',
    padding: 10,
  },
  totalLabel: {
    flex: 5,
    fontSize: 11,
    fontFamily: 'Helvetica-Bold',
    color: '#ffffff',
  },
  totalValue: {
    flex: 1,
    fontSize: 12,
    fontFamily: 'Helvetica-Bold',
    color: '#e8a020',
    textAlign: 'right',
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 40,
    right: 40,
    textAlign: 'center',
    fontSize: 8,
    color: '#94a3b8',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    borderTopStyle: 'solid',
    paddingTop: 8,
  },
  badge: {
    backgroundColor: '#e8a020',
    padding: '4 10',
    borderRadius: 4,
    marginBottom: 4,
  },
  badgeText: {
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: '#1a2744',
  },
});

const PANEL_LABELS: Record<string, string> = {
  barrierSeptumComposite: 'Barrier Septum Composite',
  barrierBackedComposite: 'Barrier Backed Composite',
};

const MOUNTING_LABELS: Record<string, string> = {
  floor: 'Floor Mount',
  wall: 'Wall Mount',
  ceiling: 'Ceiling Mount',
  suspended: 'Suspended',
};

interface QuotePDFProps {
  quote: FullQuoteData;
}

export default function QuotePDF({ quote }: QuotePDFProps) {
  const { contact: c, enclosure: e, breakdown: b } = quote;

  const sideLengthStr = Object.entries(e.sideLengths)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => `${k}: ${v}′`)
    .join('  •  ');

  return (
    <Document
      title={`DDS Quote ${quote.quoteNumber}`}
      author="DDS Acoustical Specialties"
      subject="Noise Barrier Curtain Panel Enclosure Quote"
    >
      <Page size="LETTER" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.companyName}>DDS Acoustical Specialties</Text>
            <Text style={styles.companyTagline}>Noise Barrier Curtain Panel Enclosures</Text>
          </View>
          <View>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>QUOTE</Text>
            </View>
            <Text style={styles.quoteLabel}>#{quote.quoteNumber}</Text>
            <Text style={styles.quoteDate}>{new Date(quote.quoteDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</Text>
            <Text style={[styles.quoteDate, { marginTop: 4 }]}>Valid for 30 days</Text>
          </View>
        </View>

        {/* Prepared For */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Prepared For</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Name:</Text>
            <Text style={styles.infoValue}>{c.firstName} {c.lastName}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Company:</Text>
            <Text style={styles.infoValue}>{c.companyName}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Email:</Text>
            <Text style={styles.infoValue}>{c.email}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Phone:</Text>
            <Text style={styles.infoValue}>{c.phone}</Text>
          </View>
          {c.address && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Address:</Text>
              <Text style={styles.infoValue}>{c.address}</Text>
            </View>
          )}
          {c.vendorRep && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Sales Rep:</Text>
              <Text style={styles.infoValue}>{c.vendorRep}</Text>
            </View>
          )}
        </View>

        {/* Enclosure Configuration */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Enclosure Configuration</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Type:</Text>
            <Text style={styles.infoValue}>{e.sideCount}-Sided Enclosure{e.hasRoof ? ' with Roof' : ''}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Panel Type:</Text>
            <Text style={styles.infoValue}>{PANEL_LABELS[e.panelType] ?? e.panelType}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Height:</Text>
            <Text style={styles.infoValue}>{e.height} ft</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Dimensions:</Text>
            <Text style={styles.infoValue}>{sideLengthStr}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Mounting:</Text>
            <Text style={styles.infoValue}>{MOUNTING_LABELS[e.mountingMethod] ?? e.mountingMethod}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Color:</Text>
            <Text style={[styles.infoValue, { textTransform: 'capitalize' }]}>{e.color}</Text>
          </View>
        </View>

        {/* Pricing */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pricing Detail</Text>
          {/* Table header */}
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderCell, styles.col1]}>Description</Text>
            <Text style={[styles.tableHeaderCell, styles.col2]}>Qty / Area</Text>
            <Text style={[styles.tableHeaderCell, styles.col3]}>Unit Price</Text>
            <Text style={[styles.tableHeaderCell, styles.col4]}>Total</Text>
          </View>
          {/* Line items */}
          {b.lineItems.map((li, i) => (
            <View key={i} style={[styles.tableRow, i % 2 !== 0 ? styles.tableRowAlt : {}]}>
              <Text style={[styles.tableCell, styles.col1]}>{li.label}</Text>
              <Text style={[styles.tableCell, styles.col2]}>
                {li.area != null ? `${li.area.toFixed(1)} sqft` : `${li.quantity} ea`}
              </Text>
              <Text style={[styles.tableCell, styles.col3]}>
                ${li.unitPrice.toFixed(2)}{li.area != null ? '/sqft' : '/ea'}
              </Text>
              <Text style={[styles.tableCell, styles.col4]}>${li.total.toFixed(2)}</Text>
            </View>
          ))}
          {/* Total row */}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>TOTAL</Text>
            <Text style={styles.totalValue}>${b.total.toFixed(2)}</Text>
          </View>
        </View>

        {/* Footer */}
        <Text style={styles.footer}>
          DDS Acoustical Specialties  •  This quote is valid for 30 days from the date of issue  •  Prices subject to change without notice  •  Shipping and installation not included
        </Text>
      </Page>
    </Document>
  );
}
