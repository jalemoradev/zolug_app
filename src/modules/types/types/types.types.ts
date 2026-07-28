// Espejo de Api/src/modules/types/types/catalog-response.type.ts.

/** Item de catálogo estándar (bancos, vehículos, propiedades, salud). */
export interface CatalogItem {
  id: string;
  code: string;
  label: string;
}

/** Departamento de Colombia. */
export interface Department {
  id: string;
  code: string;
  name: string;
}

/** Ciudad/municipio con su departamento. */
export interface City {
  id: string;
  code: string;
  name: string;
  departmentId: string;
}
