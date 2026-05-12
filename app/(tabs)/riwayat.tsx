import api from "@/api/axios";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    View,
} from "react-native";

export default function RiwayatScreen() {
  const [riwayat, setRiwayat] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchRiwayat = async () => {
    try {
      const res = await api.get("/riwayat");
      setRiwayat(res.data);
    } catch (e) {
      console.log("Riwayat error:", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchRiwayat();
    }, []),
  );

  if (loading)
    return (
      <ActivityIndicator style={{ flex: 1 }} size="large" color="#16a34a" />
    );

  const statusStyle = (status: string) => {
    if (status === "pending")
      return { bg: "#fef3c7", text: "#92400e", label: "⏳ Pending" };
    if (status === "lunas")
      return { bg: "#dcfce7", text: "#15803d", label: "✅ Lunas" };
    return { bg: "#f3f4f6", text: "#374151", label: status };
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Riwayat Belanja</Text>
        <Text style={styles.headerSub}>{riwayat.length} transaksi</Text>
      </View>

      <FlatList
        data={riwayat}
        keyExtractor={(item: any) => item.id.toString()}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetchRiwayat();
            }}
            colors={["#16a34a"]}
          />
        }
        renderItem={({ item }: any) => {
          const s = statusStyle(item.status_pembayaran);
          return (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.iconWrap}>
                  <Ionicons name="receipt-outline" size={20} color="#16a34a" />
                </View>
                <View style={styles.cardInfo}>
                  <Text style={styles.produkNama} numberOfLines={1}>
                    {item.product?.nama_barang ?? "Produk dihapus"}
                  </Text>
                  <Text style={styles.tanggal}>
                    {new Date(item.created_at).toLocaleDateString("id-ID", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    })}
                  </Text>
                </View>
                <View style={[styles.badge, { backgroundColor: s.bg }]}>
                  <Text style={[styles.badgeText, { color: s.text }]}>
                    {s.label}
                  </Text>
                </View>
              </View>
              <View style={styles.divider} />
              <View style={styles.cardFooter}>
                <Text style={styles.detail}>{item.jumlah} pcs</Text>
                <Text style={styles.total}>
                  Rp{Number(item.total_harga).toLocaleString("id-ID")}
                </Text>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="receipt-outline" size={56} color="#d1d5db" />
            <Text style={styles.emptyTitle}>Belum ada transaksi</Text>
            <Text style={styles.emptyText}>
              Yuk mulai belanja di Belanjain!
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f3f4f5" },
  header: {
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingTop: 52,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  headerTitle: { fontSize: 22, fontWeight: "bold", color: "#111827" },
  headerSub: { fontSize: 13, color: "#6b7280", marginTop: 2 },
  list: { padding: 16, paddingBottom: 32 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
  },
  cardHeader: { flexDirection: "row", alignItems: "center", gap: 12 },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#f0fdf4",
    justifyContent: "center",
    alignItems: "center",
  },
  cardInfo: { flex: 1 },
  produkNama: { fontSize: 14, fontWeight: "700", color: "#111827" },
  tanggal: { fontSize: 12, color: "#9ca3af", marginTop: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeText: { fontSize: 11, fontWeight: "700" },
  divider: { height: 1, backgroundColor: "#f3f4f5", marginVertical: 12 },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  detail: { fontSize: 13, color: "#6b7280" },
  total: { fontSize: 16, fontWeight: "bold", color: "#16a34a" },
  empty: { alignItems: "center", marginTop: 80 },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#374151",
    marginTop: 16,
  },
  emptyText: { fontSize: 13, color: "#9ca3af", marginTop: 4 },
});
