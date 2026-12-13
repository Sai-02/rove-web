"use client";
import { useState } from "react";
const emptyItem = { description: "", qty: "1", price: "" };
export default function Invoice() {
  const [seller, setSeller] = useState(""),
    [buyer, setBuyer] = useState(""),
    [num, setNum] = useState("001"),
    [date, setDate] = useState(() => new Date().toLocaleDateString("sv-SE")),
    [currency, setCurrency] = useState("INR"),
    [tax, setTax] = useState("0"),
    [items, set] = useState([emptyItem]);
  const price = (n: number) =>
    new Intl.NumberFormat("en", { style: "currency", currency }).format(n / 100);
  const amounts = items.map((i) => Math.round(Number(i.price) * 100) * Number(i.qty));
  const subtotal = amounts.reduce((a, b) => a + b, 0),
    charge = Math.round((subtotal * Number(tax)) / 100);
  return (
    <form
      className="panel invoice"
      onSubmit={(e) => {
        e.preventDefault();
        window.print();
      }}
    >
      <div className="fields">
        <label>
          Invoice number
          <input required maxLength={60} value={num} onChange={(e) => setNum(e.target.value)} />
        </label>
        <label>
          Date
          <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label>
          Currency
          <select value={currency} onChange={(e) => setCurrency(e.target.value)}>
            {["INR", "USD", "EUR", "GBP", "CAD", "AUD"].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="fields">
        <label>
          From
          <textarea
            required
            rows={3}
            value={seller}
            maxLength={500}
            onChange={(e) => setSeller(e.target.value)}
          />
        </label>
        <label>
          Bill to
          <textarea
            required
            rows={3}
            value={buyer}
            maxLength={500}
            onChange={(e) => setBuyer(e.target.value)}
          />
        </label>
      </div>
      {items.map((r, i) => (
        <div className="fields" key={i}>
          {(["description", "qty", "price"] as const).map((k, j) => (
            <label key={k}>
              {["Description", "Quantity", "Unit price"][j]}
              <input
                type={j ? "number" : "text"}
                required
                value={r[k]}
                maxLength={140}
                min={j === 1 ? 1 : 0}
                max={j === 1 ? 10000 : 10000000}
                step={j === 1 ? 1 : 0.01}
                onChange={(e) =>
                  set(items.map((a, m) => (m === i ? { ...a, [k]: e.target.value } : a)))
                }
              />
            </label>
          ))}
          <button
            type="button"
            disabled={items.length === 1}
            onClick={() => set(items.filter((_, j) => j !== i))}
          >
            Remove
          </button>
        </div>
      ))}
      <div className="fields">
        <button
          type="button"
          disabled={items.length >= 30}
          onClick={() => set([...items, emptyItem])}
        >
          Add item
        </button>
        <label>
          Tax (%)
          <input
            type="number"
            min={0}
            max={100}
            step=".01"
            required
            value={tax}
            onChange={(e) => setTax(e.target.value)}
          />
        </label>
      </div>
      <article className="bill">
        <h2>Invoice #{num}</h2>
        <p>
          {date} · {currency}
        </p>
        <div className="fields">
          <p>
            From
            <br />
            {seller}
          </p>
          <p>
            Bill to
            <br />
            {buyer}
          </p>
        </div>
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>Qty</th>
              <th>Price</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            {items.map((r, i) => (
              <tr key={i}>
                <td>{r.description}</td>
                <td>{r.qty}</td>
                <td>{price(Math.round(+r.price * 100))}</td>
                <td>{price(amounts[i])}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>Subtotal · {price(subtotal)}</p>
        <p>
          Tax ({tax}%) · {price(charge)}
        </p>
        <output>Total · {price(subtotal + charge)}</output>
      </article>
      <button className="action" type="submit">
        Print or save PDF
      </button>
    </form>
  );
}
