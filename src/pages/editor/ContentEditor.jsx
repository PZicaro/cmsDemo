import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Bold from "@tiptap/extension-bold";
import Italic from "@tiptap/extension-italic";
import BulletList from "@tiptap/extension-bullet-list";
import OrderedList from "@tiptap/extension-ordered-list";
import ListItem from "@tiptap/extension-list-item";
import Link from "@tiptap/extension-link";
import Paragraph from "@tiptap/extension-paragraph";
import ComponentPreview from "../../components/preview/ComponentPreview";
import FeedbackModal from  "../../components/modals/FeedbackModal"
export default function ContentEditor() {
  const API_URL = import.meta.env.VITE_API_URL;
  
  const { id } = useParams();
  const navigate = useNavigate();

  const [componentData, setComponentData] = useState(null);
  const [mediaFiles, setMediaFiles] = useState({});
  const [texts, setTexts] = useState({});
  const [previewMode, setPreviewMode] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState("success");
  const [modalTitle, setModalTitle] = useState("");
  const [modalMessage, setModalMessage] = useState("");
  const [language, setLanguage] = useState("pt-br");
  const canDelete = componentData?.key === "timeline" || componentData?.key === "our_athletes" ||  componentData?.key === "teiu_events" ;
  const [originalComponent, setOriginalComponent] = useState(null);
const [translatedComponent, setTranslatedComponent] = useState(null);

const resolvedComponent =
  language === "pt-br"
    ? originalComponent
    : translatedComponent || originalComponent;
  
    const handleAddMedia = () => {
      const newId = Date.now();
    
      const assetsList = componentData?.assets || [];
    

      const numbers = assetsList
        .map((asset) => {
          const match = asset.key?.match(/^asset_(\d+)$/);
    
          return match
            ? parseInt(match[1], 10)
            : null;
        })
        .filter(Boolean);
    
      const nextNumber =
        numbers.length > 0
          ? Math.max(...numbers) + 1
          : 1;
    
      const newAsset = {
        id: newId,
        key: `asset_${nextNumber}`,
        path: "",
        format: "",
        recommended_size: "",
      };
    
      setComponentData((prev) => ({
        ...prev,
        assets: [
          ...(prev.assets || []),
          newAsset
        ]
      }));
    };
const handleDeleteMedia = (assetId) => {
  setComponentData((prev) => ({
    ...prev,
    assets: prev.assets.filter((a) => a.id !== assetId),
  }));

  setMediaFiles((prev) => {
    const copy = { ...prev };
    delete copy[assetId];
    return copy;
  });
};
/*
useEffect(() => {
  let selected;

  if (language === "pt-br") {
    selected = originalComponent;
  } else {
    selected = translatedComponent || originalComponent;
  }

  if (!selected) return;

  setComponentData(selected);

  // atualiza textos também
  const newTexts = {};
  selected.texts.forEach((text) => {
    try {
      const parsed = JSON.parse(text.content);
      newTexts[text.id] =
        parsed?.text || (typeof parsed === "string" ? parsed : "");
    } catch {
      newTexts[text.id] = text.content || "";
    }
  });

  setTexts(newTexts);
}, [language, originalComponent, translatedComponent]);
*/
useEffect(() => {
  if (!resolvedComponent) return;

  setComponentData(resolvedComponent);

  const newTexts = {};

  resolvedComponent.texts.forEach((text) => {
    try {
      const parsed = JSON.parse(text.content);
      newTexts[text.id] =
        parsed?.text || (typeof parsed === "string" ? parsed : "");
    } catch {
      newTexts[text.id] = text.content || "";
    }
  });

  setTexts(newTexts);
}, [language, originalComponent, translatedComponent]);

useEffect(() => {
  const fetchComponent = async () => {
    try {
      const res = await fetch(
        `${API_URL}/api/getComponentById/${id}`
      );

      const data = await res.json();
      console.log("chegou esse aqui", data);

      if (res.ok) {
        setOriginalComponent(data.component);
        setTranslatedComponent(data.translated || null);

        // define inicial
        const initial = data.component;
        setComponentData(initial);

        const initialTexts = {};
        initial.texts.forEach((text) => {
          try {
            const parsed = JSON.parse(text.content);
            initialTexts[text.id] =
              parsed?.text || (typeof parsed === "string" ? parsed : "");
          } catch {
            initialTexts[text.id] = text.content || "";
          }
        });

        setTexts(initialTexts);
      }
    } catch (err) {
      console.error(err);
    }
  };

  fetchComponent();
}, [id]);
  const handleMediaUpload = (e, assetId) => {
    const file = e.target.files[0];
    if (file) {
      setMediaFiles((prev) => ({
        ...prev,
        [assetId]: file,
      }));
    }
  };
  useEffect(()=> {
    console.log('esse é o teste',componentData)
  },[componentData])

  const handleAddText = () => {
    const newId = Date.now();
  
    const textsList = componentData?.texts || [];
  
    // pega apenas os que seguem o padrão event_X_title
    const numbers = textsList
      .map((t) => {
        const match = t.key?.match(/^event_(\d+)_title$/);
        return match ? parseInt(match[1], 10) : null;
      })
      .filter(Boolean);
  
    const nextNumber =
      numbers.length > 0 ? Math.max(...numbers) + 1 : 1;
  
    const newText = {
      id: newId,
      key: `event_${nextNumber}_title`,
      content: "",
    };
  
    setComponentData((prev) => ({
      ...prev,
      texts: [...(prev.texts || []), newText],
    }));
  
    setTexts((prev) => ({
      ...prev,
      [newId]: "",
    }));
  };

  const handleDeleteText = (textId) => {
    setComponentData((prev) => ({
      ...prev,
      texts: prev.texts.filter((t) => t.id !== textId),
    }));

    setTexts((prev) => {
      const copy = { ...prev };
      delete copy[textId];
      return copy;
    });
  };

  const handleTextChange = (textId, content) => {
    setTexts((prev) => ({
      ...prev,
      [textId]: content,
    }));
  };


  const handleSave = async () => {
    try {
      const formData = new FormData();
  
      formData.append("title", componentData.title);
      formData.append("key", componentData.key);
  
      formData.append("language", language);
  
      formData.append("update_title", "Update via editor");
      formData.append("description", "Atualização feita pelo editor");
      formData.append("update_status", "approved");
  
      componentData.texts.forEach((text, index) => {
        formData.append(`texts[${index}][key]`, text.key);
  
        formData.append(
          `texts[${index}][content]`,
          texts[text.id] || ""
        );
  
        formData.append(
          `texts[${index}][min_characters]`,
          text.min_characters ?? ""
        );
  
        formData.append(
          `texts[${index}][max_characters]`,
          text.max_characters ?? ""
        );
      });
  
      componentData.assets.forEach((asset, index) => {
        formData.append(`assets[${index}][key]`, asset.key);
      
        // envia path atual
        formData.append(
          `assets[${index}][path]`,
          asset.path || ""
        );
      
        if (mediaFiles[asset.id]) {
          formData.append(
            `assets[${index}][file]`,
            mediaFiles[asset.id]
          );
        }
      
        formData.append(
          `assets[${index}][recommended_size]`,
          asset.recommended_size || ""
        );
      });
  
      const res = await fetch(
        `${API_URL}/api/createComponent`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: formData,
        }
      );
  
      const data = await res.json();
      console.log('json recebido', data )
  
      if (!res.ok) {
        console.error(data);
        alert("Erro ao salvar");
        return;
      }
  
      setModalType("success");
      setModalTitle("Sucesso!");
      setModalMessage("Componente salvo com sucesso.");
      setModalOpen(true);
  
    } catch (err) {
      console.error(err);
      alert("Erro inesperado");
    }
  };
  
  return (
    <div className="min-h-screen bg-white py-10 ">
      <div className="max-w-7xl mx-auto px-4">

        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex justify-between items-center mb-6">
          <h1 className="text-xl font-semibold text-gray-800">
            {componentData?.title} #{componentData?.id}
          </h1>

          <div className="flex gap-3">
          <button
            onClick={() => navigate(-1)}
            className="cursor-pointer px-5 py-2 border border-black text-gray-700 rounded-xl hover:bg-gray-100 transition flex items-center gap-2"
          >
            ← Voltar
          </button>

            <button
              onClick={() => setPreviewMode((prev) => !prev)}
              className="cursor-pointer px-5 py-2 border border-black text-black rounded-xl hover:bg-black hover:text-white transition"
            >
              {previewMode ? "Fechar Preview" : "Preview"}
            </button>

            <button
              onClick={handleSave}
              className="cursor-pointer px-5 py-2 bg-black text-white rounded-xl hover:bg-gray-800 transition"
            >
              Salvar
            </button>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setLanguage((prev) => (prev === "pt-br" ? "en" : "pt-br"))}
                className={`w-14 h-7 flex items-center rounded-full p-1 transition-all duration-300 ${
                  language === "en" ? "bg-black" : "bg-gray-300"
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full shadow-md transform transition-all duration-300 flex items-center justify-center overflow-hidden ${
                    language === "en" ? "translate-x-7" : "translate-x-0"
                  }`}
                >
                  <img
                    src={
                      language === "pt-br"
                        ? "/cms/img/br.png"
                        : "/cms/img/us.png"
                    }
                    alt="flag"
                    className="w-full h-full object-cover rounded-full"
                  />
                </div>
              </button>

            </div>
          </div>
        </div>

        <div className="flex gap-6 relative">

        <div
          className={`
            transition-all duration-500 ease-in-out
            ${
              previewMode &&
              ((componentData?.texts?.length ?? 0) > 0 ||
                (componentData?.assets?.length ?? 0) > 0)
                ? "w-[60%]"
                : "w-full"
            }
          `}
        >
            <div className="space-y-6">
            {(componentData?.assets?.length ?? 0) > 0 && (
  <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-6">

    <h2 className="font-semibold text-gray-700">
      Assets
    </h2>

    {componentData?.assets?.map((asset) => (
      <div
        key={asset.id}
        className="
          relative
          border
          border-gray-200
          rounded-xl
          p-4
          flex
          flex-col
          gap-2
        "
      >

        {canDelete && (
          <button
            onClick={() =>
              handleDeleteMedia(asset.id)
            }
            className="
              absolute
              top-2
              right-2
              text-gray-400
              hover:text-red-500
            "
          >
            <div className="w-[20px] h-[20px]">
              <img
                src="/cms/img/icons8-lixeira-cheia-50.png"
                className="w-full h-full"
              />
            </div>
          </button>
        )}

        <label className="text-sm font-medium text-gray-600">
          {asset.key}
        </label>

        {asset.recommended_size && (
          <p className="text-xs text-blue-500">
            Tamanho recomendado:
            {" "}
            {asset.recommended_size}
          </p>
        )}

<input
  type="file"
  accept="image/*,video/*"
  onChange={(e) =>
    handleMediaUpload(
      e,
      asset.id
    )
  }
  className="
    text-sm
    file:mr-4
    file:py-2
    file:px-4
    file:border-0
    file:rounded-lg
    file:bg-black
    file:text-white
  "
/>

        {mediaFiles[asset.id] && (
          <p className="text-xs text-green-600">
            Novo:
            {" "}
            {mediaFiles[asset.id].name}
          </p>
        )}

        <p className="text-xs text-gray-400 truncate">
          Atual:
          {" "}
          {asset.path || "Nova mídia"}
        </p>

      </div>
    ))}

    {canDelete && (
      <div
        onClick={handleAddMedia}
        className="
          flex
          flex-col
          items-center
          justify-center
          border-2
          border-dashed
          border-gray-300
          rounded-xl
          p-6
          cursor-pointer
          hover:border-black
          hover:bg-gray-50
          transition
        "
      >
        <span className="text-3xl mb-2">
          ＋
        </span>

        <span className="text-sm text-gray-500">
          Adicionar asset
        </span>
      </div>
    )}

  </div>
)}


          {(componentData?.texts?.length ?? 0) > 0 && (
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-6">
                <h2 className="font-semibold text-gray-700">Textos</h2>

                {componentData?.texts?.map((text) => (
                  <div key={text.id} className="relative">

                    {canDelete && (
                      <button
                        onClick={() => handleDeleteText(text.id)}
                        className="absolute top-2 right-2 text-gray-400 hover:text-red-500"
                      >
                            <div className="w-[20px] h-[20px] ">
                              <img className="w-full h-full" src="/cms/img/icons8-lixeira-cheia-50.png"/>
                            </div>
                      </button>
                    )}

                    <TextEditor
                      text={text}
                      onChange={handleTextChange}
                    />
                  </div>
                ))}
                {canDelete && (
                  <div
                    onClick={handleAddText}
                    className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl p-6 cursor-pointer hover:border-black hover:bg-gray-50 transition"
                  >
                    <span className="text-3xl mb-2">＋</span>
                    <span className="text-sm text-gray-500">
                      Adicionar texto
                    </span>
                  </div>
                )}
              </div>
          )}
            </div>
          </div>

          <div
            className={`
              
              sticky top-4
              max-h-[calc(100vh-2rem)]
              overflow-y-auto
              transition-all duration-500 ease-in-out
              ${
                previewMode
                  ? "w-[70%] opacity-100 translate-x-0"
                  : (
                      (componentData?.texts?.length ?? 0) === 0 &&
                      (componentData?.assets?.length ?? 0) === 0
                    )
                  ? "w-full opacity-100 translate-x-0"
                  : "w-0 opacity-0 translate-x-10 pointer-events-none"
              }
            `}
          >
            <ComponentPreview 
              componentData={componentData}  
              texts={texts}
              mediaFiles={mediaFiles}
            />
        
          </div>

        </div>
      </div>
      <FeedbackModal
      isOpen={modalOpen}
      onClose={() => {
        setModalOpen(false);
        window.location.reload(); 
      }}
      type={modalType}
      title={modalTitle}
      message={modalMessage}
      />
    </div>
  );
}


function TextEditor({ text, onChange }) {
  const isLink = text.key === "link";

  const [linkValue, setLinkValue] = useState(() => {
    try {
      const parsed = JSON.parse(text.content);
      return parsed?.text || parsed || "";
    } catch {
      return text.content || "";
    }
  });
  const getTextLength = (html) => {
    const div = document.createElement("div");
    div.innerHTML = html || "";
    return div.textContent.trim().length;
  };

  useEffect(() => {
    if (isLink) {
      onChange(text.id, linkValue);
    }
  }, [linkValue]);

  const parseContent = (content) => {
    try {
      const parsed = JSON.parse(content);
      if (parsed?.text) return parsed.text;
      if (typeof parsed === "string") return parsed;
      return "";
    } catch {
      return content;
    }
  };
  const maxCharacters = text.max_characters || Infinity;

  const editor = useEditor({
    extensions: [
      StarterKit,
      Bold,
      Italic,
      Paragraph,
      BulletList,
      OrderedList,
      ListItem,
      Link,
    ],
    content: parseContent(text.content),
    immediatelyRender: false,
  
    editorProps: {
      handleTextInput(view, from, to, insertedText) {
        const currentLength = editor?.storage?.characterCount?.characters?.() 
  ?? getTextLength(editor?.getHTML() || "");
  
        const selectedLength = to - from;
  
        const futureLength =
          currentLength -
          selectedLength +
          insertedText.length;
  
        return futureLength > maxCharacters;
      },
  
      handlePaste(view, event) {
        const pastedText =
          event.clipboardData?.getData("text") || "";
  
        const currentLength = getTextLength(
          view.dom.innerHTML
        );
  
        if (
          currentLength + pastedText.length >
          maxCharacters
        ) {
          return true;
        }
  
        return false;
      },
    },
  });

  useEffect(() => {
    if (!editor || isLink) return;
  
    const currentContent = editor.getHTML();
    const newContent = parseContent(text.content);
  
    if (currentContent !== newContent) {
      editor.commands.setContent(newContent);
    }
  }, [editor, text.content, isLink]);
  
  useEffect(() => {
    if (!editor || isLink) return;
  
    const update = () => {
      onChange(text.id, editor.getHTML());
    };
  
    editor.on("update", update);
  
    // salva conteúdo inicial também
    onChange(text.id, editor.getHTML());
  
    return () => {
      editor.off("update", update);
    };
  }, [editor, isLink, text.id]);

  const buttonClass = (active) =>
    `px-3 py-1.5 rounded-lg text-sm border transition ${
      active
        ? "bg-black text-white border-black"
        : "bg-white text-gray-600 border-gray-200 hover:bg-gray-100"
    }`;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-600">
          {text.key}
        </label>

      </div>

      {isLink ? (
        <input
          type="text"
          placeholder="https://exemplo.com"
          value={linkValue}
          onChange={(e) => setLinkValue(e.target.value)}
          className="w-full border border-gray-200 rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-black outline-none"
        />
      ) : (
        <>
          {/* TOOLBAR */}
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => editor.chain().focus().toggleBold().run()}
              className={buttonClass(editor?.isActive("bold"))}
            >
              B
            </button>

            <button
              onClick={() => editor.chain().focus().toggleItalic().run()}
              className={buttonClass(editor?.isActive("italic"))}
            >
              I
            </button>

            <button
              onClick={() => editor.chain().focus().toggleBulletList().run()}
              className={buttonClass(editor?.isActive("bulletList"))}
            >
              • Lista
            </button>

            <button
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
              className={buttonClass(editor?.isActive("orderedList"))}
            >
              1. Lista
            </button>
          </div>

          {/* EDITOR */}
          <div className="border border-gray-200 rounded-xl px-3 py-2 focus-within:ring-2 focus-within:ring-black transition">
            <EditorContent
              editor={editor}
              className="
                w-full
                [&_.ProseMirror]:min-h-[100px]
                [&_.ProseMirror]:outline-none
                [&_.ProseMirror]:text-sm
              "
            />
            <div className="flex justify-between items-center mt-2 text-xs text-gray-400">
              <span>
                Mínimo Recomendado: {text.min_characters || 0}
              </span>

              <span>
                {getTextLength(editor?.getHTML())} / {text.max_characters || "∞"}
              </span>
            </div>
          </div>

      </>
      )}
    </div>
  );
}