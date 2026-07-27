import { createListsFeedBehaviorContract } from "../ListsFeedAdapter";

describe("ListsFeedAdapter", () => {
  it("declara apertura de lista sin mezclarla con rutas de news", () => {
    const onOpenList = jest.fn();
    const list = { id: "lista-1" };
    const contract = createListsFeedBehaviorContract({ onOpenList });

    contract.onOpenDetail(list);

    expect(contract.mode).toBe("embedded");
    expect(contract.entityType).toBe("list");
    expect(onOpenList).toHaveBeenCalledWith(list, {});
  });
});
