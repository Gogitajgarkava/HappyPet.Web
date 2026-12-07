import type { Meta, StoryObj } from '@storybook/react-vite'
import { InfoList, InfoRow } from '../components/ui'

const meta: Meta = { title: 'UI/InfoList' }
export default meta

export const Details: StoryObj = {
  render: () => (
    <InfoList columns={2}>
      <InfoRow label="სახეობა" value="ძაღლი" />
      <InfoRow label="ჯიში" value="ლაბრადორი" />
      <InfoRow label="ფერი" value="ყავისფერი" />
      <InfoRow label="ზომა" value="საშუალო" />
    </InfoList>
  ),
}
