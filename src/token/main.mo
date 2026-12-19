import Principal "mo:base/principal";
import HashMap "mo:base/hashmap";
import Iter "mo:base/iter";
import Debug "mo:base/debug";

actor Token {

    let owner : Principal = Principal.fromText("gs5la-grl5n-5vidx-2mw24-nyacp-urvic-v2a7h-mw7xy-ctnpy-akvj4-mae");

    let totalSupply : Nat = 1000000000;
    let symbol : Text = "ZYNGR";

    private stable var balanceEntries : [(Principal, Nat)] = [];

    private var balances = HashMap.HashMap<Principal, Nat>(1, Principal.equal, Principal.hash);
    if (balances.size() < 1) {
        balances.put(owner, totalSupply);
    }
    private func getBalance(who : Principal) : Nat {
        switch (balances.get(who)) {
            case null 0;
            case (?result) result;
        };
    };

    public query func balanceOf(who : Principal) : async Nat {
        return getBalance(who);
    };

    public query func getSymbol() : async Text {
        return symbol;
    };

    public shared(msg) func payOut() : async Text {
        Debug.print(debug_show(msg.caller));
        if (balances.get(msg.caller) == null) {
            let amount : Nat = 10000;
            let result = await transfer(msg.caller, amount);
            return result;
        } else {
            return "You already claimed tokens";
        }
    };

    public shared(msg) func transfer(to : Principal, amount : Nat) : async Text {
        let fromBalance = getBalance(msg.caller);
        if (fromBalance >= amount) {
            let newBalanceFrom : Nat = fromBalance - amount;
            balances.put(msg.caller, newBalanceFrom);

            let toBalance = getBalance(to);
            let newBalanceTo : Nat = toBalance + amount;
            balances.put(to, newBalanceTo);

            return "Success";
        } else {
            return "Not enough tokens";
        }
    };

    system func preupgrade() {
        balanceEntries := Iter.toArray(balances.entries());
    };

    system func postupgrade() {
        balances := HashMap.fromIter<Principal, Nat>(balanceEntries.vals(), 1, Principal.equal, Principal.hash);
    };
}