import { createContext, useContext, useState, useEffect } from "react";
import { useUser } from "./UserContext";
import type { AITool } from "../components/listing/types";

export interface App {
    langId:number;
}

interface AppContextType {
    langId:number
    setLangId: (langId: number) => void
    aiDataset: AITool[][] | null
    setAiDataset: (aiDataset: AITool[][]) => void
}

const AppContext = createContext<AppContextType>({
    langId:0,
    setLangId: () => {},
    aiDataset: null,
    setAiDataset: () => {}
});

export const useApp = () => useContext(AppContext)

export function AppProvider({ children }: { children: React.ReactNode }) {
    const [langId, setLangId] = useState(0);
    const [aiDataset, setAiDataset] = useState<AITool[][] | null>(null);
    const { user, isConnected } = useUser();

    useEffect(() => {
        if (user && isConnected) {
            setLangId(user.langId)
        }
    }, [isConnected])

    useEffect(() => {
        const fetchData = async () => {
            const res = await fetch("/back/ai_tool", {
                method:"GET",
                headers: {
                    "X-id":"front",
                    "Content-Type": "application/json"
                }
            })
            if (!res.ok)
                return
            const data = await res.json() as {message: string, data:AITool[][]}
            setAiDataset(data.data)
        }
        fetchData()
    }, [])

    return (
        <AppContext.Provider value={{ langId, setLangId, aiDataset, setAiDataset }}>
        {children}
        </AppContext.Provider>
    );
}