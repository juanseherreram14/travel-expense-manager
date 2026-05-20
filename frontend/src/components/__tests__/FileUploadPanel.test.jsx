import { fireEvent, render, screen } from "@testing-library/react";

import FileUploadPanel from "../FileUploadPanel";


describe("FileUploadPanel", () => {
  it("accepts a dropped file", () => {
    render(<FileUploadPanel onUpload={vi.fn()} loading={false} />);

    const dropZone = screen.getByTestId("file-drop-zone");
    const file = new File(["invoice body"], "factura.txt", { type: "text/plain" });

    fireEvent.drop(dropZone, {
      dataTransfer: {
        files: [file],
      },
    });

    expect(screen.getByText("factura.txt")).toBeInTheDocument();
    expect(screen.getByText(/Ready to process/i)).toBeInTheDocument();
  });
});
