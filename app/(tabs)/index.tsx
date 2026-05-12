import api from "@/api/axios";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const BASE_URL = "http://172.16.1.148:8000"; // ← ganti IP WiFi kamu

export default function HomeScreen() {
  const [products, setProducts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const router = useRouter();

  const fetchProducts = async () => {
    try {
      const res = await api.get("/products");
      setProducts(res.data.data);
      setFiltered(res.data.data);
    } catch (e) {
      console.log("Fetch error:", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchProducts();
    }, []),
  );

  const handleSearch = (text: string) => {
    setSearch(text);
    setFiltered(
      !text
        ? products
        : products.filter((p: any) =>
            p.nama_barang.toLowerCase().includes(text.toLowerCase()),
          ),
    );
  };

  if (loading)
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#16a34a" />
      </View>
    );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerSub}>Selamat datang 👋</Text>
          <Text style={styles.headerTitle}>Belanjain</Text>
        </View>
        <View style={styles.headerIcon}>
          <Ionicons name="storefront-outline" size={24} color="#16a34a" />
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchWrap}>
        <Ionicons
          name="search-outline"
          size={18}
          color="#9ca3af"
          style={{ marginLeft: 12 }}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Cari produk..."
          placeholderTextColor="#9ca3af"
          value={search}
          onChangeText={handleSearch}
        />
        {search !== "" && (
          <TouchableOpacity
            onPress={() => handleSearch("")}
            style={{ paddingRight: 12 }}
          >
            <Ionicons name="close-circle" size={18} color="#9ca3af" />
          </TouchableOpacity>
        )}
      </View>

      {/* Grid */}
      <FlatList
        data={filtered}
        keyExtractor={(item: any) => item.id.toString()}
        numColumns={2}
        contentContainerStyle={styles.grid}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetchProducts();
            }}
            colors={["#16a34a"]}
          />
        }
        renderItem={({ item }: any) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() =>
              router.push({
                pathname: "/detail",
                params: { product: JSON.stringify(item) },
              })
            }
            activeOpacity={0.85}
          >
            {item.gambar ? (
              <Image
                source={{ uri: `${BASE_URL}/storage/${item.gambar}` }}
                style={styles.img}
              />
            ) : (
              <View style={[styles.img, styles.noImg]}>
                <Ionicons name="image-outline" size={32} color="#d1d5db" />
              </View>
            )}
            <View style={styles.cardBody}>
              <Text style={styles.nama} numberOfLines={2}>
                {item.nama_barang}
              </Text>
              <Text style={styles.harga}>
                Rp{Number(item.harga).toLocaleString("id-ID")}
              </Text>
              <View style={styles.row}>
                <Text style={styles.stok}>Stok: {item.stok}</Text>
                {item.stok === 0 && <Text style={styles.habis}>Habis</Text>}
              </View>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="search-outline" size={48} color="#d1d5db" />
            <Text style={styles.emptyText}>Produk tidak ditemukan</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f3f4f5" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingTop: 52,
    paddingBottom: 16,
  },
  headerSub: { fontSize: 13, color: "#6b7280" },
  headerTitle: { fontSize: 22, fontWeight: "bold", color: "#15803d" },
  headerIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#f0fdf4",
    justifyContent: "center",
    alignItems: "center",
  },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    margin: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    elevation: 1,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 11,
    paddingHorizontal: 10,
    fontSize: 14,
    color: "#111827",
  },
  grid: { paddingHorizontal: 10, paddingBottom: 20 },
  card: {
    flex: 1,
    margin: 6,
    backgroundColor: "#fff",
    borderRadius: 14,
    overflow: "hidden",
    elevation: 2,
  },
  img: { width: "100%", aspectRatio: 1 },
  noImg: {
    backgroundColor: "#f9fafb",
    justifyContent: "center",
    alignItems: "center",
  },
  cardBody: { padding: 10 },
  nama: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 4,
    lineHeight: 18,
  },
  harga: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#16a34a",
    marginBottom: 4,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  stok: { fontSize: 11, color: "#9ca3af" },
  habis: {
    fontSize: 10,
    color: "#ef4444",
    fontWeight: "bold",
    backgroundColor: "#fef2f2",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  empty: { alignItems: "center", marginTop: 60 },
  emptyText: { color: "#9ca3af", marginTop: 12, fontSize: 14 },
});
