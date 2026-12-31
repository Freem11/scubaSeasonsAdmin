import { useCallback, useState } from 'react';

/** The two rooms of the admin tool. src/styles/tokens.scss holds the colours of each room. */
export type Room = 'light' | 'deep';

/** The key of localStorage that keeps the room. The script in index.html reads the same key before the first paint. */
export const ROOM_STORAGE_KEY = 'ssAdminRoom';

const ROOM_ATTRIBUTE = 'data-ss-room';

const readRoom = (): Room => (document.documentElement.getAttribute(ROOM_ATTRIBUTE) === 'deep' ? 'deep' : 'light');

/** Gives the room of the page and a function that goes to the other room. The choice stays after a reload and after a sign-out. */
export function useRoom() {
  const [room, setRoom] = useState<Room>(readRoom);

  const toggleRoom = useCallback(() => {
    const next: Room = readRoom() === 'deep' ? 'light' : 'deep';
    document.documentElement.setAttribute(ROOM_ATTRIBUTE, next);
    try {
      localStorage.setItem(ROOM_STORAGE_KEY, next);
    } catch (error) {
      // The browser can refuse the storage. The room then changes for this page only.
      console.log('The room was not saved,', error);
    }
    setRoom(next);
  }, []);

  return { room, toggleRoom };
}
