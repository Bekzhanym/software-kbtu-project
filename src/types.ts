export type Event = {
  id: string;
  name: string;
  capacity: number;
  deadline: string; // ISO date YYYY-MM-DD
};

export type Registration = {
  id: string;
  fullName: string;
  email: string;
  eventId: string;
};

export type RegistrationInput = {
  fullName: string;
  email: string;
  eventId: string;
};
