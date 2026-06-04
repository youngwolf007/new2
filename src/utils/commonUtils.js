import { data } from "jquery";
import { Button } from "primereact/button";

export const dateConverter = (date) => {
  if (date === null) return "";
  return date.split("T")[0];
};

export const dateTimeConverter = (date) => {
  if (date === null) return "";
  return date.replace("T", " ");
};

export const dateISOConverter = (selectedDate) => {
  return `${selectedDate?.getFullYear()}-${(selectedDate?.getMonth() + 1)
    .toString()
    .padStart(2, "0")}-${selectedDate?.getDate().toString().padStart(2, "0")}`;
};

export const headerElementEvaluation = (title, subTitle, jobCode) => {
  return (
    <div className="inline-flex align-items-center justify-content-center gap-2">
      <div className="col-12">
        <span className="font-bold white-space-nowrap">{title}</span>
        <span
          class="ms-3 p-tag p-component p-tag-pending"
          data-pc-name="tag"
          data-pc-section="root"
          draggable="true"
        >
          <span class="p-tag-value" data-pc-section="value">
            {subTitle}
          </span>

        </span>

      </div>
      <div className="col-12">
        <span className="fw-normal fs-6 white-space-nowrap"  >
          {jobCode}
        </span>
      </div>

    </div>
  );
};
//model
export const headerElement = (title, subTitle) => {
  return (
    <div className="inline-flex align-items-center justify-content-center gap-2">
      <span className="font-bold white-space-nowrap">{title}</span>
      <span
        class="ms-3 p-tag p-component p-tag-pending"
        data-pc-name="tag"
        data-pc-section="root"
        draggable="true"
      >
        <span class="p-tag-value" data-pc-section="value">
          {subTitle}
        </span>
      </span>
    </div>
  );
};

export const footerContent = (setVisible) => {
  return (
    <div>
      <Button
        label="Ok"
        icon="pi pi-check"
        onClick={() => setVisible(false)}
        autoFocus
      />
    </div>
  );
};

export const formatTime = (totalSeconds) => {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
};

export const maskEmail = (email) => {
  if (!email) return "";

  const [name, domain] = email.split("@");

  if (!name || !domain) return email;

  const visibleChars = 2;
  const maskedName =
    name.length > visibleChars
      ? name.slice(0, visibleChars) + "*".repeat(name.length - visibleChars)
      : name[0] + "*";

  return `${maskedName}@${domain}`;
}