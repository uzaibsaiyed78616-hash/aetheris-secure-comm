// LocalStorage ya IndexedDB mein offline messages store karne ke liye
export const saveToOutbox = (targetMac, messageData) => {
  const existingQueue = JSON.parse(
    localStorage.getItem(`outbox_${targetMac}`) || "[]",
  );
  const newQueue = [
    ...existingQueue,
    { ...messageData, timestamp: Date.now(), delivered: false },
  ];
  localStorage.setItem(`outbox_${targetMac}`, JSON.stringify(newQueue));
  console.log("Message saved to offline queue for:", targetMac);
};

export const getOutbox = (targetMac) => {
  return JSON.parse(localStorage.getItem(`outbox_${targetMac}`) || "[]");
};

export const clearOutbox = (targetMac) => {
  localStorage.removeItem(`outbox_${targetMac}`);
};
