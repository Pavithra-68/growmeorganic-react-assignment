import { useEffect, useRef, useState } from "react";
import { DataTable } from "primereact/datatable";
import type { DataTableStateEvent } from "primereact/datatable";
import { Column } from "primereact/column";
import { OverlayPanel } from "primereact/overlaypanel";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";

import type { Artwork, ApiResponse } from "./types/artwork";

const ROWS_PER_PAGE = 12;

const App = () => {
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);

  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

  const [globalSelectCount, setGlobalSelectCount] = useState<number>(0);

  const [selectCount, setSelectCount] = useState("");
  const overlayRef = useRef<OverlayPanel>(null);

  const fetchArtworks = async (pageNumber: number) => {
    setLoading(true);
    try {
      const response = await fetch(
        `https://api.artic.edu/api/v1/artworks?page=${pageNumber}`
      );
      const result: ApiResponse = await response.json();

      setArtworks(result.data);
      setTotalRecords(result.pagination.total);
    } catch (error) {
      console.error("Error fetching artworks:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArtworks(page);
  }, [page]);

  const onPage = (event: DataTableStateEvent) => {
    const newPage = (event.page ?? 0) + 1;
    setPage(newPage);
  };

  const selectedRowsOnPage: Artwork[] = artworks.filter((row, index) => {
    const globalIndex = (page - 1) * ROWS_PER_PAGE + index;

    return (
      selectedIds.has(row.id) ||
      (globalSelectCount > 0 && globalIndex < globalSelectCount)
    );
  });

  const onSelectionChange = (e: any) => {
    setGlobalSelectCount(0);

    const updatedIds = new Set(selectedIds);

    artworks.forEach((row) => updatedIds.delete(row.id));

    const selectedRows: Artwork[] = e.value || [];

    selectedRows.forEach((row) => {
      updatedIds.add(row.id);
    });

    setSelectedIds(updatedIds);
  };

  const handleCustomSelect = () => {
    const count = parseInt(selectCount);

    if (!count || count <= 0) {
      alert("Enter a valid number");
      return;
    }

    setGlobalSelectCount(count);
    setSelectedIds(new Set()); 

    setSelectCount("");
    overlayRef.current?.hide();
  };

  const totalSelected =
    globalSelectCount > 0 ? globalSelectCount : selectedIds.size;

  return (
    <div className="card" style={{ padding: "1rem" }}>
      <div style={{ marginBottom: "0.75rem", fontWeight: 500 }}>
        Selected: {totalSelected} rows
      </div>

      <div style={{ marginBottom: "1rem" }}>
        <Button
          label="Custom Select Rows"
          icon="pi pi-chevron-down"
          onClick={(e) => overlayRef.current?.toggle(e)}
        />
      </div>

      <OverlayPanel ref={overlayRef}>
        <div
          style={{
            padding: "1rem",
            width: "280px",
            boxSizing: "border-box",
          }}
        >
          <h4 style={{ marginTop: 0, marginBottom: "0.5rem" }}>
            Select Multiple Rows
          </h4>

          <div style={{ marginBottom: "0.75rem", fontSize: "0.9rem" }}>
            Enter number of rows to select across all pages
          </div>

          <InputText
            type="number"
            value={selectCount}
            onChange={(e) => setSelectCount(e.target.value)}
            placeholder="Enter number"
            style={{ width: "100%", marginBottom: "0.75rem" }}
          />

          <Button
            label="Select"
            onClick={handleCustomSelect}
            style={{ width: "100%" }}
          />
        </div>
      </OverlayPanel>

      <DataTable
        value={artworks}
        lazy
        paginator
        rows={ROWS_PER_PAGE}
        first={(page - 1) * ROWS_PER_PAGE}
        totalRecords={totalRecords}
        onPage={onPage}
        loading={loading}
        selection={selectedRowsOnPage}
        onSelectionChange={onSelectionChange}
        selectionMode="multiple"
        dataKey="id"
        tableStyle={{ minWidth: "60rem" }}
      >
        <Column selectionMode="multiple" headerStyle={{ width: "3rem" }} />
        <Column field="title" header="Title" />
        <Column field="place_of_origin" header="Place of Origin" />
        <Column field="artist_display" header="Artist" />
        <Column field="inscriptions" header="Inscriptions" />
        <Column field="date_start" header="Date Start" />
        <Column field="date_end" header="Date End" />
      </DataTable>
    </div>
  );
};

export default App;