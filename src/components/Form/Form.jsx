import "./Form.css";

/**
 * @typedef {object} FormInputOption
 * @property {string|number} value - The value of the option.
 * @property {string} label - The visible label for the option.
 * @property {boolean} [hidden] - Whether the option should be hidden.
 */

/**
 * @typedef {object} FormInput
 * @property {string} id - A unique identifier for the input field.
 * @property {string} label - The label for the input field.
 * @property {'text' | 'password' | 'email' | 'number' | 'dropdown'} type - The type of the input field.
 * @property {string} name - The name attribute for the input field.
 * @property {string} [placeholder] - The placeholder text for the input field.
 * @property {string} [autocomplete] - The autocomplete attribute for the input field.
 * @property {boolean} [dissabled] - Whether the input field is disabled.
 * @property {string} [defaultValue] - The default value for a dropdown.
 * @property {FormInputOption[]} [options] - The options for a dropdown select field.
 */

/**
 * A reusable component for rendering a form with a title and a dynamic set of input fields.
 *
 * @param {object} props - The component props.
 * @param {string} props.title - The title to be displayed above the form.
 * @param {FormInput[]} props.form - An array of objects, each defining an input field for the form.
 * @param {(event: React.FormEvent<HTMLFormElement>) => void} props.action - The function to be executed when the form is submitted.
 * @param {React.ReactNode} [props.children] - Optional additional elements to be rendered within the form, before the submit button.
 * @param {string} [props.actionName='Submit'] - The text to display on the submit button.
 * @returns {React.ReactElement} The Form component.
 */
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
