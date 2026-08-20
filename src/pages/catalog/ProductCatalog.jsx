import { useState, useMemo, useEffect, useRef } from "react";
import FeedbackModal from "../../components/modals/FeedbackModal";
import FilterBar from "../../components/catalog/FilterBar";
import CatalogHeader from "../../components/catalog/CatalogHeader";
import ProductTableRow from "../../components/catalog/ProductTableRow";
import CatalogPreview from "../../components/catalog/CatalogPreview"; 
import ProductPreview from "../../components/catalog/ProductPreview"; 
import ProductForm from "../../components/catalog/ProductForm";
import Pagination from "../../components/catalog/Pagination";

export default function ProductCatalog() {
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [liveFormData, setLiveFormData] = useState(null); 
  const [showFilters, setShowFilters] = useState(false);
  const [isViewOnly, setIsViewOnly] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const [filters, setFilters] = useState({ name: "", brand: "", category: "", volume: "" });
  const [feedback, setFeedback] = useState({ isOpen: false, type: "success", title: "", message: "" });

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(8);
  const tableContainerRef = useRef(null);
  const API_URL = import.meta.env.VITE_API_URL || "";
  
  

  const fetchProducts = async () => {
    try {
      const response = await fetch(`${API_URL}/api/products`);
      const data = await response.json();
      console.log('catálogo', data)

      setProducts(data.data || data);
    } catch (error) {
      console.error("Erro ao buscar produtos:", error);
      setFeedback({
        isOpen: true,
        type: "error",
        title: "Erro",
        message: "Não foi possível carregar os produtos."
      });
    }
  };
  useEffect(() => {
    fetchProducts();
  }, []);                                                                

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchName = p.title?.toLowerCase().includes(filters.name.toLowerCase());
      const matchBrand = filters.brand ? p.brand === filters.brand : true;
      const matchCategory = filters.category ? p.category === filters.category : true;
      const matchVolume = filters.volume ? p.volume === filters.volume : true;
      return matchName && matchBrand && matchCategory && matchVolume;
    });
  }, [products, filters]);

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage) || 1;

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [totalPages, currentPage]);

  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentTableProducts = filteredProducts.slice(startIndex, startIndex + itemsPerPage);
const handleDeleteProduct = async (id) => {
  try {
    const product = products.find((p) => p.id === id);

    if (!product) return;

    const response = await fetch(
      `${API_URL}/api/updateProducts/${id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          status: "pending_deletion",
          previous_status: product.status,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error(data);

      setFeedback({
        isOpen: true,
        type: "error",
        title: "Erro",
        message: "Não foi possível solicitar exclusão.",
      });

      return;
    }

    setProducts((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              status: "pending_deletion",
            }
          : p
      )
    );

    setFeedback({
      isOpen: true,
      type: "success",
      title: "Solicitação enviada",
      message: "Produto enviado para análise de exclusão.",
    });

  } catch (error) {
    console.error(error);

    setFeedback({
      isOpen: true,
      type: "error",
      title: "Erro",
      message: "Erro ao solicitar exclusão.",
    });
  }
};
  useEffect(() => {
    if (!tableContainerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const width = entry.contentRect.width;
        if (width === 0) return; 
        const containerHeight = entry.contentRect.height;
        const headHeight = 52;
        const rowHeight = showPreview ? 54 : 72;
        const calculatedItems = Math.floor((containerHeight - headHeight - 5) / rowHeight);
        setItemsPerPage(Math.max(1, calculatedItems));
      }
    });
    observer.observe(tableContainerRef.current);
    return () => observer.disconnect();
  }, [showPreview, isFormOpen, showFilters]);

  const handleAdd = () => {
    const emptyProduct = { title: "", tagline: "", brand: "", category: "", volume: "", usage: "", variacoes: [] };
    setSelectedProduct(null);
    setLiveFormData(emptyProduct);
    setIsViewOnly(false);
    setIsFormOpen(true);
    setShowPreview(false);
  };

  const handleEdit = (product) => {
    console.log('handle edit', product);
    setSelectedProduct(product);
    setLiveFormData(product);
    setIsViewOnly(false);
    setIsFormOpen(true);
    setShowPreview(false);
  };

  const handleView = (product) => {
    console.log('handleView' , product)
    setSelectedProduct(product);
    setLiveFormData(product);
    setIsViewOnly(true);
    setIsFormOpen(true);
    setShowPreview(false);
  };

  const handleSave = async (formData) => {
    if (selectedProduct) {
      setProducts(products.map(p => p.id === selectedProduct.id ? { ...p, ...formData } : p));
    } else {
      const newProduct = {
        ...formData,
        id: products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1,
      };
      setProducts([...products, newProduct]);
    }
    await fetchProducts();
    
    setIsFormOpen(false);
    setFeedback({ isOpen: true, type: "success", title: "Sucesso!", message: "Produto salvo com êxito." });
  };

  return (
    <div className="w-full h-full flex flex-col font-sans overflow-hidden bg-transparent p-2 lg:p-4">
      
      <div className="shrink-0 mb-3 lg:mb-4">
        <CatalogHeader
          showFilters={showFilters}
          setShowFilters={setShowFilters}
          onAdd={handleAdd}
          showPreview={showPreview}
          setShowPreview={(val) => {
            setShowPreview(val);
            if (val) setIsFormOpen(false);
          }}
          isFormOpen={isFormOpen}
          setIsFormOpen={setIsFormOpen}
        />

        {showFilters && (
          <div className="mt-4 animate-in fade-in slide-in-from-top-2 duration-300">
            <FilterBar
              filters={filters}
              setFilters={setFilters}
              clearFilters={() => setFilters({ name: "", brand: "", category: "", volume: "" })}
            />
          </div>
        )}
      </div>

      <div className="flex flex-row gap-0 lg:gap-4 items-stretch flex-1 min-h-0 pb-1">
        
        <div className={`transition-all duration-500 ease-in-out h-full overflow-hidden min-w-0 ${isFormOpen ? 'w-0 opacity-0 invisible' : showPreview ? 'lg:w-[45%] opacity-100' : 'w-full opacity-100'}`}>
          <div className="bg-white border border-dark rounded-xl overflow-hidden shadow-sm flex flex-col h-full">
            <div className="flex-1 overflow-hidden" ref={tableContainerRef}>
              <table className="w-full text-sm text-left border-collapse">
                <thead className="bg-[#F3F3F3] text-primary text-[11px] font-bold uppercase tracking-widest border-b border-dark sticky top-0 z-10">
                  <tr>
                    <th className="px-6 py-4">Código</th>
                    <th className="px-6 py-4">Produto</th>
                    <th className="px-4 py-4 text-center">Categoria</th>
                    {!showPreview && <th className="px-4 py-4 text-center">Variações</th>}
                    <th className="px-6 py-4 text-center">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {currentTableProducts.map((produto) => (
                    <ProductTableRow
                      key={produto.id}
                      product={produto}
                      onEdit={handleEdit}
                      onView={handleView}
                      onDelete={handleDeleteProduct}
                      isCompact={showPreview}
                    />
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t border-gray-100">
              <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
            </div>
          </div>
        </div>

        <div className={`transition-all duration-500 ease-in-out h-full overflow-hidden min-w-0 ${isFormOpen ? 'w-full lg:w-[50%] opacity-100' : 'w-0 opacity-0 invisible'}`}>
          {isFormOpen && (
            <ProductForm
              initialData={selectedProduct}
              isReadOnly={isViewOnly}
              onClose={() => setIsFormOpen(false)}
              onSave={handleSave}
              onChange={setLiveFormData} 
            />
          )}
        </div>

        <div className={`transition-all duration-500 ease-in-out h-full overflow-hidden min-w-0 ${isFormOpen ? 'w-full lg:w-[50%] opacity-100' : 'w-0 opacity-0 invisible'}`}>
          <ProductPreview formData={liveFormData} />
        </div>

        <div className={`transition-all duration-500 ease-in-out h-full overflow-hidden min-w-0 ${showPreview && !isFormOpen ? 'lg:w-[55%] opacity-100' : 'w-0 opacity-0 invisible'}`}>
          <CatalogPreview products={filteredProducts} />
        </div>

      </div>

      <FeedbackModal
        isOpen={feedback.isOpen}
        type={feedback.type}
        title={feedback.title}
        message={feedback.message}
        onClose={() => setFeedback({ ...feedback, isOpen: false })}
      />
    </div>
  );
}