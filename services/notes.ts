// NotesService: lightweight persistence for user/repo notes via localStorage
// - Namespaced keys per entity
// - Safe on server (no-op getters) and typed CRUD helpers
import { UserNote, RepoNote } from '../types/github';

export class NotesService {
  private static instance: NotesService;
  private userNotesKey = 'github_explorer_user_notes';
  private repoNotesKey = 'github_explorer_repo_notes';

  private constructor() {}

  public static getInstance(): NotesService {
    if (!NotesService.instance) {
      NotesService.instance = new NotesService();
    }
    return NotesService.instance;
  }

  // ---------- User Notes ----------
  getUserNotes(): UserNote[] {
    if (typeof window === 'undefined') return [];
    try {
      const notes = localStorage.getItem(this.userNotesKey);
      return notes ? JSON.parse(notes) : [];
    } catch (error) {
      console.error('Error loading user notes:', error);
      return [];
    }
  }

  // Create a new user-scoped note
  saveUserNote(username: string, note: string): UserNote {
    const notes = this.getUserNotes();
    const newNote: UserNote = {
      id: Date.now().toString(),
      username,
      note,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    notes.push(newNote);
    localStorage.setItem(this.userNotesKey, JSON.stringify(notes));
    return newNote;
  }

  // Update user note content by id
  updateUserNote(id: string, note: string): UserNote | null {
    const notes = this.getUserNotes();
    const noteIndex = notes.findIndex(n => n.id === id);

    if (noteIndex === -1) return null;

    notes[noteIndex].note = note;
    notes[noteIndex].updatedAt = new Date().toISOString();

    localStorage.setItem(this.userNotesKey, JSON.stringify(notes));
    return notes[noteIndex];
  }

  // Remove user note by id
  deleteUserNote(id: string): boolean {
    const notes = this.getUserNotes();
    const filteredNotes = notes.filter(n => n.id !== id);

    if (filteredNotes.length === notes.length) return false;

    localStorage.setItem(this.userNotesKey, JSON.stringify(filteredNotes));
    return true;
  }

  // Convenience: fetch only notes belonging to a single user
  getUserNotesForUser(username: string): UserNote[] {
    return this.getUserNotes().filter(note => note.username === username);
  }

  // ---------- Repository Notes ----------
  getRepoNotes(): RepoNote[] {
    if (typeof window === 'undefined') return [];
    try {
      const notes = localStorage.getItem(this.repoNotesKey);
      return notes ? JSON.parse(notes) : [];
    } catch (error) {
      console.error('Error loading repo notes:', error);
      return [];
    }
  }

  // Create a note tied to a specific repository
  saveRepoNote(username: string, repoName: string, note: string): RepoNote {
    const notes = this.getRepoNotes();
    const newNote: RepoNote = {
      id: Date.now().toString(),
      username,
      repoName,
      note,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    notes.push(newNote);
    localStorage.setItem(this.repoNotesKey, JSON.stringify(notes));
    return newNote;
  }

  // Update repo note content by id
  updateRepoNote(id: string, note: string): RepoNote | null {
    const notes = this.getRepoNotes();
    const noteIndex = notes.findIndex(n => n.id === id);

    if (noteIndex === -1) return null;

    notes[noteIndex].note = note;
    notes[noteIndex].updatedAt = new Date().toISOString();

    localStorage.setItem(this.repoNotesKey, JSON.stringify(notes));
    return notes[noteIndex];
  }

  // Remove repo note by id
  deleteRepoNote(id: string): boolean {
    const notes = this.getRepoNotes();
    const filteredNotes = notes.filter(n => n.id !== id);

    if (filteredNotes.length === notes.length) return false;

    localStorage.setItem(this.repoNotesKey, JSON.stringify(filteredNotes));
    return true;
  }

  // Queries
  getRepoNotesForRepo(username: string, repoName: string): RepoNote[] {
    return this.getRepoNotes().filter(note => 
      note.username === username && note.repoName === repoName
    );
  }

  getRepoNotesForUser(username: string): RepoNote[] {
    return this.getRepoNotes().filter(note => note.username === username);
  }
}

export const notesService = NotesService.getInstance();
