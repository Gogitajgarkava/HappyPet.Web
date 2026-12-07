import type { Meta, StoryObj } from '@storybook/react-vite'
import { Field, Input, Select, Textarea } from '../components/ui'

const meta: Meta = { title: 'UI/Input' }
export default meta

export const Form: StoryObj = {
  render: () => (
    <div className="grid max-w-md gap-3">
      <Field label="სახელი" htmlFor="name"><Input id="name" defaultValue="ბელა" /></Field>
      <Field label="სახეობა" htmlFor="species"><Select id="species"><option>ძაღლი</option><option>კატა</option></Select></Field>
      <Field label="აღწერა" htmlFor="about" hint="არასავალდებულო"><Textarea id="about" /></Field>
      <Field label="ტელეფონი" htmlFor="phone" error="ფორმატი: +9955XXXXXXXX."><Input id="phone" defaultValue="555" /></Field>
    </div>
  ),
}
