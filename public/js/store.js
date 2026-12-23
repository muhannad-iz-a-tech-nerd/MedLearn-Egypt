// Central, deliberately small client-side store. No tokens or personal data go into localStorage.
export const GRADE_OPTIONS = [
  { value: "first", label: "الصف الأول الثانوي" },
  { value: "second", label: "الصف الثاني الثانوي" },
  { value: "third", label: "الصف الثالث الثانوي" },
  { value: "other", label: "مرحلة أخرى / مهتم" },
];

export function gradeLabel(value) {
  return GRADE_OPTIONS.find((g) => g.value === value)?.label ?? "";
}

export const store = {
  user: null,
  authChecked: false,
  references: null,
  listeners: new Set(),
  setUser(user) {
    this.user = user ?? null;
    this.emit("auth");
  },
  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  },
  emit(topic) {
    for (const fn of [...this.listeners]) {
      try {
        fn(topic);
      } catch (error) {
        console.error("store listener failed", error);
      }
    }
  },
  get isStudent() {
    return this.user?.role === "student";
  },
  get isGuest() {
    return this.user?.role === "guest";
  },
};
