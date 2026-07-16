const PUBLIC_LOCATION_API_BASE = "https://provinces.open-api.vn/api/v2";

async function fetchAdministrativeLocation(path) {
  const response = await fetch(`${PUBLIC_LOCATION_API_BASE}${path}`, {
    method: "GET",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Administrative location API failed with status ${response.status}`);
  }

  return response.json();
}

export async function listAdministrativeProvinces() {
  const data = await fetchAdministrativeLocation("/p/");
  const rows = Array.isArray(data) ? data : [];
  return rows.map((row) => ({
    code: String(row.code),
    name: row.name,
    provinceId: Number(row.code),
    provinceName: row.name,
  }));
}

export async function listAdministrativeWards(provinceId) {
  const data = await fetchAdministrativeLocation(`/p/${Number(provinceId)}?depth=2`);
  const rows = Array.isArray(data?.wards) ? data.wards : [];
  return rows.map((row) => ({
    code: String(row.code),
    name: row.name,
    wardCode: String(row.code),
    wardName: row.name,
    provinceId: Number(row.province_code ?? provinceId),
  }));
}
