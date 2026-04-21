import { create } from 'zustand';

export const useBookingStore = create((set) => ({
  selectedSeats: [],
  currentShow: null,
  totalAmount: 0,

  selectSeat: (seat) =>
    set((state) => {
      const seatStr = `${seat.row}${seat.number}`;
      const exists = state.selectedSeats.some(
        (s) => `${s.row}${s.number}` === seatStr
      );

      let newSeats;
      if (exists) {
        newSeats = state.selectedSeats.filter(
          (s) => `${s.row}${s.number}` !== seatStr
        );
      } else {
        newSeats = [...state.selectedSeats, seat];
      }

      return {
        selectedSeats: newSeats,
      };
    }),

  clearSelectedSeats: () =>
    set({
      selectedSeats: [],
      totalAmount: 0,
    }),

  setCurrentShow: (show) =>
    set({ currentShow: show }),

  setTotalAmount: (amount) =>
    set({ totalAmount: amount }),

  isSelected: (seat) => {
    const state = useBookingStore.getState();
    return state.selectedSeats.some(
      (s) => `${s.row}${s.number}` === `${seat.row}${seat.number}`
    );
  },
}));
