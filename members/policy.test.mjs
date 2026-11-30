import {test} from "node:test";
import assert from "node:assert/strict";
import {isTab,qualifyingSubscription,sameOrigin,safeStripeUid,publicPrice} from "./policy.mjs";
test("only known application pages",()=>{assert.equal(isTab("trading"),true);assert.equal(isTab("constructor"),false);assert.equal(isTab("../data"),false)});
test("subscription bound to verified UID and configured price",()=>{
 const sub={status:"active",metadata:{firebase_uid:"uid1"},items:{data:[{price:{id:"price_1"}}]}};
 assert.equal(qualifyingSubscription(sub,"uid1","price_1"),true);
 for(const status of ["incomplete","past_due","unpaid","canceled","trialing","paused"]) assert.equal(qualifyingSubscription({...sub,status},"uid1","price_1"),false);
 assert.equal(qualifyingSubscription(sub,"uid2","price_1"),false);
 assert.equal(qualifyingSubscription(sub,"uid1","price_2"),false);
});
test("strict same-origin and search identifier validation",()=>{
 assert.equal(sameOrigin("https://example.com","https://example.com"),true);
 assert.equal(sameOrigin("https://evil.example","https://example.com"),false);
 assert.equal(sameOrigin(undefined,"https://example.com"),false);
 assert.equal(safeStripeUid("abc_123-xyz"),true);
 assert.equal(safeStripeUid("x' OR 'x"),false);
});
test("price comes from configured recurring Stripe price",()=>{
 const p={active:true,type:"recurring",unit_amount:999,currency:"gbp",billing_scheme:"per_unit",recurring:{interval:"month",interval_count:1,usage_type:"licensed"}};
 assert.equal(publicPrice(p),"£9.99 / month");
 assert.equal(publicPrice({...p,active:false}),null);
 assert.equal(publicPrice({...p,type:"one_time"}),null);
});
