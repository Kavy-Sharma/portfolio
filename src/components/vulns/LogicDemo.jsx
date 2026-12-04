import React, { useState } from 'react';

export default function LogicDemo() {
  const [mode, setMode] = useState(0);
  const [qty, setQty] = useState(1);
  const [gift, setGift] = useState(0);
  const [coupons, setCoupons] = useState(0);
  const [heldNotice, setHeldNotice] = useState(false);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    if (nextMode === 1) {
      setQty((prev) => Math.max(1, prev));
      setGift((prev) => Math.max(0, prev));
      setCoupons((prev) => Math.min(1, prev));
      setHeldNotice(false);
    } else {
      setHeldNotice(false);
    }
  };

  const changeQty = (delta) => {
    if (mode === 1 && qty + delta < 1) {
      setHeldNotice(true);
      return;
    }
    setHeldNotice(false);
    setQty((prev) => prev + delta);
  };

  const changeGift = (delta) => {
    if (mode === 1 && gift + delta < 0) {
      setHeldNotice(true);
      return;
    }
    setHeldNotice(false);
    setGift((prev) => prev + delta);
  };

  const applyCoupon = () => {
    if (mode === 1 && coupons >= 1) {
      setHeldNotice(true);
      return;
    }
    setHeldNotice(false);
    setCoupons((prev) => prev + 1);
  };

  const resetCart = () => {
    setQty(1);
    setGift(0);
    setCoupons(0);
    setHeldNotice(false);
  };

  const rawTotal = Math.round((qty * 80 + gift * 100) * Math.pow(0.8, coupons));
  const total = mode === 1 ? Math.max(0, rawTotal) : rawTotal;

  let verdict = null;
  if (total <= 0 || coupons > 1) {
    verdict = mode === 1
      ? { ok: true, text: 'Server held the line.' }
      : {
          ok: false,
          text: total < 0 ? 'The shop now owes me money.' : 'Coupon stacked. Free stuff.'
        };
  } else if (mode === 1 && heldNotice) {
    verdict = { ok: true, text: 'Server held the line.' };
  }

  return (
    <div className="vuln-demo">
      <div className="vuln-demo-top">
        <span className="vuln-demo-label">
          Try it — break the shop's checkout math
        </span>
        <div className="vuln-seg" role="group" aria-label="Checkout validation mode">
          <button
            type="button"
            className={mode === 0 ? 'on' : ''}
            onClick={() => switchMode(0)}
          >
            Rules not enforced
          </button>
          <button
            type="button"
            className={mode === 1 ? 'on' : ''}
            onClick={() => switchMode(1)}
          >
            Rules enforced
          </button>
        </div>
      </div>

      <div className="vuln-shop">
        <div className="vuln-shop-item">
          <div>
            <b>Headphones</b>
            <div className="vuln-shop-sub">$80 each</div>
          </div>
          <div className="vuln-qty">
            <button
              type="button"
              className="vuln-btn"
              aria-label="Decrease headphones quantity"
              onClick={() => changeQty(-1)}
            >
              −
            </button>
            <span className="vuln-qty-val">{qty}</span>
            <button
              type="button"
              className="vuln-btn"
              aria-label="Increase headphones quantity"
              onClick={() => changeQty(1)}
            >
              +
            </button>
          </div>
        </div>

        <div className="vuln-shop-item">
          <div>
            <b>Gift card</b>
            <div className="vuln-shop-sub">$100 each</div>
          </div>
          <div className="vuln-qty">
            <button
              type="button"
              className="vuln-btn"
              aria-label="Decrease gift card quantity"
              onClick={() => changeGift(-1)}
            >
              −
            </button>
            <span className="vuln-qty-val">{gift}</span>
            <button
              type="button"
              className="vuln-btn"
              aria-label="Increase gift card quantity"
              onClick={() => changeGift(1)}
            >
              +
            </button>
          </div>
        </div>

        <div className="vuln-shop-item">
          <div>
            <b>Coupon</b>
            <div className="vuln-shop-sub">
              SAVE20 · 20% off {coupons ? `· ${coupons} applied` : ''}
            </div>
          </div>
          <button type="button" className="vuln-btn" onClick={applyCoupon}>
            Apply coupon
          </button>
        </div>

        <div className="vuln-shop-total">
          <span>Total to pay</span>
          <span className={total < 0 ? 'vuln-t-bad' : ''}>${total}</span>
        </div>
      </div>

      <div className="vuln-row" style={{ marginTop: 10 }}>
        <button type="button" className="vuln-btn" onClick={resetCart}>
          Reset cart
        </button>
        <span className="vuln-hint">
          {mode === 0
            ? 'Try negative quantities or applying SAVE20 multiple times'
            : 'Server clamps quantities and allows at most 1 coupon'}
        </span>
      </div>

      {verdict && (
        <div className={`vuln-verdict ${verdict.ok ? 'ok' : 'bad'}`}>
          {verdict.text}
        </div>
      )}
    </div>
  );
}
