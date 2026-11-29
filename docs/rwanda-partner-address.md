# Rwanda partner address integration

## Source and coverage

Use National Institute of Statistics of Rwanda (NISR) **Cell Boundary 2022 (Open Data)** as the source candidate for the province through cell hierarchy. Its attribute table includes the province, district, sector and cell names and codes. The source vintage is the 2022 census mapping. The census report lists 5 province-level units including the City of Kigali, 30 districts, 416 sectors, 2,148 cells and 14,436 villages. These are published reference counts, not counts from an import. No location dataset is bundled or seeded by this frontend change.

- [NISR 2022 open cell boundary service](https://gis-server.statistics.gov.rw/server/rest/services/Hosted/Cell_Boundary_2022__Open_Data_/FeatureServer/layers)
- [NISR census report and national coverage](https://alpha.statistics.gov.rw/sites/default/files/documents/2025-02/Population%20size%2C%20structure%20and%20distribution_as_of_06-07_2023_updatedasof08_03_2024.pdf)
- [NISR data terms and CC BY 4.0 attribution](https://www.gis.statistics.gov.rw/terms-use)

NISR's general data terms specify CC BY 4.0 with attribution unless the specific release states an exception. Check and archive the specific export's terms, attribution, source URL, extraction date, and checksum before importing. Extract attributes without geometry, paginate the export, preserve leading zeros in codes, reject inconsistent labels or parent links, and compare unique counts at each level to the published reference before applying changes. Use official codes as unique keys and transactional upserts in parent order. Report differences for review. Any later village import needs its own parent and coverage checks. The current form covers Province, District, Sector and Cell plus an optional street or building line.

## Proposed Laravel contract used by the frontend mocks

The backend checkout was unavailable. Verify existing geographic schema and routes before implementing or adapting this contract. Each successful lookup returns HTTP 200 and `{"success":true,"data":[{"id":"official-or-stable-id","name":"Display name","parent_id":null}]}`. A child record must return the exact requested parent ID. IDs may be strings or safe positive JSON integers. Preserve official codes as strings. Return complete lists per parent in a stable order. If the existing API requires pagination, agree the envelope and adapt the frontend to load all pages without silently truncating the list.

| Route | Parent query |
| --- | --- |
| GET /api/locations/provinces | None |
| GET /api/locations/districts | province_id |
| GET /api/locations/sectors | district_id |
| GET /api/locations/cells | sector_id |

Missing and malformed parents should return 422 and unknown parents should return 404. Keep lookup responses free of private data. Cache by trusted parent and dataset version, then invalidate on a successful import. The frontend uses the existing configured Sanctum transport and restricts lookups to authorized Admin/CEO registration pages. A failed lookup or an unverified chain blocks submission.

POST /api/marketplace/admin/organizations receives country Rwanda, province_id, district_id, sector_id, cell_id, organization fields, and optional additional_address up to 255 characters. The frontend sends IDs as strings and checks the entire chain against Laravel lookups before POST. Laravel must independently validate the same chain and insert in a transaction. Use the existing ownerless creation requirements. Return HTTP 201 with success true and the saved organization, including explicit owner_id null, country Rwanda, the four saved IDs, and pending status and verification. Confirm this contract in staging before release.

## Database and rollout

- Inspect existing geographic tables and the organizations schema. Reuse any authoritative existing hierarchy. Where needed add normalized province, district, sector, and cell tables with unique official codes and indexed parent foreign keys. Add nullable foreign keys and optional additional_address to organizations through forward-only migrations. Preserve existing country, city, ownership, and membership columns and records.
- Review the nullable-owner migration independently. Preserve all current owner foreign-key behavior. Validate new Rwanda Admin registrations at the API boundary while legacy records remain readable with null geographic IDs. Backfill only deterministic, reviewed matches, record provenance, and leave ambiguous values for manual resolution. Preserve country and city values already stored on legacy records.
- Validate import completeness and idempotency against an isolated database. Test lookup results and invalid parents, tampered parent combinations, authorized ownerless institution and company writes, rollback and pending verification, unauthorized denial, and unchanged legacy records and self-registration.
- Review migration SQL, import counts, and a restorable database backup for staging first. Obtain approval for production migration, import, and release after staging checks. No migration or data import was performed here.
