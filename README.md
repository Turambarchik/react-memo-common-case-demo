# ⚛️ React Memo Reference Pitfall

> A mistake I've seen many times in real projects.  
> Everything looks correct at first glance, but `React.memo` still doesn't work as expected.

---

## 💡 What This Demo Shows

At first glance, everything seems properly optimized:

- `React.memo` is used to prevent unnecessary re-renders
- `useCallback` is used for stable function references
- State is managed correctly

However, after moving logic into a custom hook, **the optimization silently breaks.**

---

## 🔍 Why This Happens

The custom hook returns a **new object on every render**.

Even if:
- values are unchanged
- functions are memoized

...the object itself has a new reference, so `React.memo` detects a prop change and triggers a re-render.

---

## 🔎 Two Scenarios in the Demo

### 1. ✅ Stable Reference — works as expected

Props are passed directly:

```jsx
<StableReferenceResult query={directQuery} />
```

| Event | Result |
|-------|--------|
| Parent re-renders | ❌ Child does **NOT** re-render |
| Reference | Remains stable ✅ |

---

### 2. ❌ Broken Reference — after custom hook

Props are wrapped in an object returned from a hook:

```jsx
<BrokenReferenceResult searchModel={searchModel} />
```

| Event | Result |
|-------|--------|
| Parent re-renders | ⚠️ Child **DOES** re-render |
| Reason | `searchModel` is a new object every time |

---

## 🧠 Key Insight

> **`React.memo` relies on reference equality, not deep comparison.**

Even if your data hasn't changed, a **new object reference** will break memoization.

---

## ✅ The Fix

Memoize the object returned from the custom hook using `useMemo`:

```jsx
function useSearchModel() {
  const [query, setQuery] = useState("");

  const handleQueryChange = useCallback((event) => {
    setQuery(event.target.value);
  }, []);

  return useMemo(() => {
    return {
      query,
      handleQueryChange,
    };
  }, [query, handleQueryChange]);
}
```

Now:

| Event | Result |
|-------|--------|
| Parent re-renders | ❌ Child does **NOT** re-render |
| Reference | Stays stable ✅ |

---

## 🚀 How to Run

```bash
npm install
npm run dev
```

---

## 🎯 Takeaway

Memoization is not only about memoizing **values** and **callbacks**.

It's also about keeping **references stable across the entire chain** — including the objects returned from custom hooks.

```
❌ Unstable chain:
useState + useCallback → new object → React.memo sees change → re-render

✅ Stable chain:
useState + useCallback → useMemo(object) → React.memo sees no change → no re-render
```

---

## 📌 Rule of Thumb

| What you memoize | Hook to use |
|------------------|-------------|
| A computed value | `useMemo` |
| A function | `useCallback` |
| An object (e.g. returned from a hook) | `useMemo` wrapping the whole object |