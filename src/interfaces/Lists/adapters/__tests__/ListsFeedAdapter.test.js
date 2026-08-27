import { createListsFeedBehaviorContract } from "../ListsFeedAdapter";

describe("ListsFeedAdapter", () => {
  it("declares list opening without mixing it with news routes", () => {
    const onOpenList = jest.fn();
    const list = { id: "lista-1" };
    const contract = createListsFeedBehaviorContract({ onOpenList });

    contract.onOpenDetail(list);

    expect(contract.mode).toBe("embedded");
    expect(contract.entityType).toBe("list");
    expect(onOpenList).toHaveBeenCalledWith(list, {});
  });
});
