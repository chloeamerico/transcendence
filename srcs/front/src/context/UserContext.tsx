// src/context/UserContext.tsx
import { createContext, useContext, useState, useEffect } from 'react'

export interface UserData {
  first_name: string;
  last_name: string;
  email: string;
  type: string;
  sub: string;
  cursusId: number;
  langId:number;
  apis: string[];
  gamesXP: number;
}

interface UserContextType {
  user: UserData | null;
  setUser: (user: UserData | null) => void;
  loading: boolean;
  isConnected: boolean;
  setIsConnected: (isConnected: boolean) => void;
}

const UserContext = createContext<UserContextType>({
  user: null,
  setUser: () => {},
  loading: true,
  isConnected: false,
  setIsConnected: () => {}
})

export const useUser = () => useContext(UserContext)

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserData | null>(null)
  const [loading, setLoading] = useState(true)
  const [isConnected, setIsConnected] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      const res = await fetch('/back/profile', {
        method: "GET",
        headers: {
          "X-id": "front"
        },
      })
      if (!res.ok) {
        if (res.status === 401) {
          const d = await res.json() as { error:string }
          if (d.error === 'unauthorized') {
            const res1 = await fetch('/back/random_sessionId', {
              method: "GET",
              headers: {
                'X-id': "front",
                "Content-Type": "application/json"
              }
            })
            if (!res1.ok)
              return;
            setLoading(false);
            setIsConnected(false);
          }
        }
        return;
      }
      const userData = await res.json() as {message:string, profile:UserData};
      setUser(userData.profile);
      setLoading(false)
      setIsConnected(true)
    }
    fetchData();
  }, [])

  return (
    <UserContext.Provider value={{ user, setUser, loading, isConnected, setIsConnected }}>
      {children}
    </UserContext.Provider>
  )
}