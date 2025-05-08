import "./Form.css";

export default function Form({ title, form, action, children, actionName = 'Submit' }) {
  //console.log(form);
  return (
    <div className="center">
      <h1 className="form-title">{title}</h1>
      <form method="POST" className="form" onSubmit={action}>
        {form.map((input) => (
          <div key={input.id} className="mb-3">
            <label className="form-label">{input.label}
              
            </label>
            {input.type === "dropdown" ? (
              <select
                name={input.name}
                className="form-control"
                autoComplete={input.autocomplete || "off"}
                defaultValue={input.defaultValue}
                id={input.dissabled ? "disabledInput" : undefined}
                disabled={input.dissabled}>
                {input.options.map((option) => ( (option.hidden !== true || input.dissabled) &&
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type={input.type}
                name={input.name}
                id={input.id}
                placeholder={input.placeholder}
                className="form-control"
                autoComplete={input.autocomplete || "off"}
                disabled={input.dissabled}
              />
            )}
          </div>
        ))}
        {children && children}
        <button type="submit" className="btn btn-primary form-button">
          {actionName}
        </button>
      </form>
    </div>
  );
}
